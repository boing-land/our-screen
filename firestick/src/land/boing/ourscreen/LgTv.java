package land.boing.ourscreen;

import android.os.SystemClock;
import android.util.Log;

import org.json.JSONObject;

import java.io.IOException;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/**
 * The line to the LG TV over Wi-Fi. The TV does volume and mute itself,
 * and passes arrows, OK, Back, Rewind and Forward on to the Fire Stick through the HDMI cable.
 */
class LgTv {
    static final String TAG = "OurScreenTV";
    private final String host;
    private final String clientKey;
    private final String manifest;
    private Ws main;
    private Ws pointer;
    private final LinkedBlockingQueue<String> replies = new LinkedBlockingQueue<>(64);

    LgTv(String host, String clientKey, String manifest) {
        this.host = host.trim();
        this.clientKey = clientKey.trim();
        this.manifest = manifest.trim();
    }

    private boolean isUp() {
        return main != null && main.isOpen() && pointer != null && pointer.isOpen();
    }

    private void closeAll() {
        if (main != null) main.close();
        if (pointer != null) pointer.close();
        main = null;
        pointer = null;
    }

    private void connect() throws Exception {
        closeAll();
        replies.clear();
        long t0 = SystemClock.elapsedRealtime();
        Ws m = Ws.connect("ws://" + host + ":3000", 3000, new Ws.Listener() {
            public void onText(String text) { replies.offer(text); }
            public void onClosed(String why) { Log.i(TAG, "TV line closed: " + why); }
        });
        try {
            String payload = "{\"client-key\":\"" + clientKey + "\"," + manifest.substring(manifest.indexOf('{') + 1);
            m.send("{\"type\":\"register\",\"id\":\"register_0\",\"payload\":" + payload + "}");
            String reg = waitFor("\"registered\"", 6000);
            if (reg == null) throw new IOException("the TV did not let us in");
            m.send("{\"type\":\"request\",\"id\":\"ptr\",\"uri\":\"ssap://com.webos.service.networkinput/getPointerInputSocket\"}");
            String ptr = waitFor("socketPath", 4000);
            if (ptr == null) throw new IOException("the TV gave no key line");
            String path = new JSONObject(ptr).getJSONObject("payload").getString("socketPath");
            Ws p = Ws.connect(path, 3000, new Ws.Listener() {
                public void onText(String text) { }
                public void onClosed(String why) { Log.i(TAG, "TV key line closed: " + why); }
            });
            main = m;
            pointer = p;
            Log.i(TAG, "TV line ready in " + (SystemClock.elapsedRealtime() - t0) + " ms");
        } catch (Exception e) {
            m.close();
            throw e;
        }
    }

    private String waitFor(String needle, long ms) throws InterruptedException {
        long end = SystemClock.elapsedRealtime() + ms;
        while (true) {
            long left = end - SystemClock.elapsedRealtime();
            if (left <= 0) return null;
            String s = replies.poll(left, TimeUnit.MILLISECONDS);
            if (s == null) return null;
            if (s.contains(needle)) return s;
            if (s.contains("\"type\":\"error\"")) { Log.w(TAG, "TV said: " + s); return null; }
        }
    }

    /** Opens the line if it is not open. Returns true when it is ready. */
    synchronized boolean warm() {
        if (isUp()) return true;
        try {
            connect();
            return true;
        } catch (Exception e) {
            Log.w(TAG, "TV line not ready: " + e);
            closeAll();
            return false;
        }
    }

    /** Presses one button on the TV: UP, DOWN, LEFT, RIGHT, ENTER, BACK, REWIND, FASTFORWARD, VOLUMEUP, VOLUMEDOWN, MUTE. */
    synchronized boolean button(String name) {
        for (int attempt = 0; attempt < 2; attempt++) {
            try {
                if (!isUp()) connect();
                pointer.send("type:button\nname:" + name + "\n\n");
                return true;
            } catch (Exception e) {
                Log.w(TAG, "button " + name + " failed: " + e);
                closeAll();
            }
        }
        return false;
    }

    /** Switches the TV off (Power button on the phone remote). */
    synchronized boolean turnOff() {
        for (int attempt = 0; attempt < 2; attempt++) {
            try {
                if (!isUp()) connect();
                main.send("{\"type\":\"request\",\"id\":\"off\",\"uri\":\"ssap://system/turnOff\"}");
                return true;
            } catch (Exception e) {
                Log.w(TAG, "turn off failed: " + e);
                closeAll();
            }
        }
        return false;
    }

    String host() { return host; }

    synchronized void shutdown() { closeAll(); }
}
