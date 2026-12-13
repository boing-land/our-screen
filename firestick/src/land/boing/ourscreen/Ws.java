package land.boing.ourscreen;

import android.util.Base64;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.security.SecureRandom;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/** A very small WebSocket client (text messages only). Enough for the LG TV and for our own relay. */
class Ws {
    interface Listener {
        void onText(String text);
        void onClosed(String why);
    }

    private Socket sock;
    private DataInputStream in;
    private OutputStream out;
    private final SecureRandom rnd = new SecureRandom();
    private volatile boolean open;
    private Listener listener;
    /** When anything last arrived (elapsedRealtime). Lets the owner notice a line that has gone silent. */
    volatile long lastRx = android.os.SystemClock.elapsedRealtime();

    static Ws connect(String url, int timeoutMs, Listener listener) throws IOException {
        URI u = URI.create(url);
        boolean tls = "wss".equals(u.getScheme());
        String host = u.getHost();
        int port = u.getPort() > 0 ? u.getPort() : (tls ? 443 : 80);
        Socket s = new Socket();
        s.connect(new InetSocketAddress(host, port), timeoutMs);
        s.setSoTimeout(timeoutMs);
        if (tls) {
            SSLSocket ss = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(s, host, port, true);
            ss.setSoTimeout(timeoutMs);
            ss.startHandshake();
            if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(host, ss.getSession())) {
                ss.close();
                throw new IOException("TLS name mismatch for " + host);
            }
            s = ss;
        }
        s.setTcpNoDelay(true);
        Ws w = new Ws();
        w.sock = s;
        w.in = new DataInputStream(new BufferedInputStream(s.getInputStream()));
        w.out = s.getOutputStream();
        w.listener = listener;

        byte[] keyBytes = new byte[16];
        w.rnd.nextBytes(keyBytes);
        String path = (u.getRawPath() == null || u.getRawPath().length() == 0) ? "/" : u.getRawPath();
        if (u.getRawQuery() != null) path += "?" + u.getRawQuery();
        String req = "GET " + path + " HTTP/1.1\r\n"
                + "Host: " + host + (u.getPort() > 0 ? ":" + port : "") + "\r\n"
                + "Upgrade: websocket\r\nConnection: Upgrade\r\n"
                + "Sec-WebSocket-Key: " + Base64.encodeToString(keyBytes, Base64.NO_WRAP) + "\r\n"
                + "Sec-WebSocket-Version: 13\r\n\r\n";
        w.out.write(req.getBytes("UTF-8"));
        w.out.flush();
        String status = w.readLine();
        if (status == null || !status.contains(" 101")) {
            s.close();
            throw new IOException("WebSocket refused: " + status);
        }
        while (true) {
            String line = w.readLine();
            if (line == null) { s.close(); throw new IOException("closed during handshake"); }
            if (line.length() == 0) break;
        }
        s.setSoTimeout(0);
        w.open = true;
        Thread t = new Thread(w::readLoop, "ws-read");
        t.setDaemon(true);
        t.start();
        return w;
    }

    private String readLine() throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        while (true) {
            int c = in.read();
            if (c < 0) return b.size() == 0 ? null : b.toString("UTF-8");
            if (c == '\n') break;
            if (c != '\r') b.write(c);
            if (b.size() > 8192) throw new IOException("header too long");
        }
        return b.toString("UTF-8");
    }

    boolean isOpen() { return open; }

    void send(String text) throws IOException { sendFrame(0x1, text.getBytes("UTF-8")); }

    void ping() throws IOException { sendFrame(0x9, new byte[0]); }

    private synchronized void sendFrame(int opcode, byte[] payload) throws IOException {
        if (!open) throw new IOException("not open");
        int len = payload.length;
        ByteArrayOutputStream b = new ByteArrayOutputStream(len + 14);
        b.write(0x80 | opcode);
        if (len < 126) {
            b.write(0x80 | len);
        } else if (len < 65536) {
            b.write(0x80 | 126);
            b.write((len >> 8) & 0xff);
            b.write(len & 0xff);
        } else {
            b.write(0x80 | 127);
            for (int i = 7; i >= 0; i--) b.write((int) (((long) len >> (8 * i)) & 0xff));
        }
        byte[] mask = new byte[4];
        rnd.nextBytes(mask);
        b.write(mask, 0, 4);
        for (int i = 0; i < len; i++) b.write(payload[i] ^ mask[i & 3]);
        try {
            out.write(b.toByteArray());
            out.flush();
        } catch (IOException e) {
            close();
            throw e;
        }
    }

    private void readLoop() {
        String why = "closed";
        try {
            ByteArrayOutputStream msg = new ByteArrayOutputStream();
            while (open) {
                int b0 = in.readUnsignedByte();
                int b1 = in.readUnsignedByte();
                lastRx = android.os.SystemClock.elapsedRealtime();
                boolean fin = (b0 & 0x80) != 0;
                int op = b0 & 0x0f;
                boolean masked = (b1 & 0x80) != 0;
                long len = b1 & 0x7f;
                if (len == 126) len = in.readUnsignedShort();
                else if (len == 127) len = in.readLong();
                if (len < 0 || len > 4L * 1024 * 1024) throw new IOException("frame too large");
                byte[] mask = null;
                if (masked) { mask = new byte[4]; in.readFully(mask); }
                byte[] data = new byte[(int) len];
                in.readFully(data);
                if (masked) for (int i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
                if (op == 0x8) { why = "other side closed"; break; }
                if (op == 0x9) { sendFrame(0xA, data); continue; }
                if (op == 0xA) continue;
                msg.write(data, 0, data.length);
                if (fin) {
                    String text = msg.toString("UTF-8");
                    msg.reset();
                    if (listener != null) listener.onText(text);
                }
            }
        } catch (Exception e) {
            why = String.valueOf(e);
        }
        boolean wasOpen = open;
        close();
        if (wasOpen && listener != null) listener.onClosed(why);
    }

    void close() {
        open = false;
        try { sock.close(); } catch (Exception ignored) { }
    }
}
