package land.boing.ourscreen;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import android.util.Log;
import android.view.KeyEvent;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.atomic.AtomicInteger;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** Runs quietly in the background and carries out what the phone remote asks for. */
public class RemoteService extends Service {
    static final String TAG = "OurScreenRemote";
    static final String EXTRA_KEY = "k";
    static final String RELAY_URL = Config.SERVER.replaceFirst("^http", "ws") + "/tv/api/remote";
    private ExecutorService work;
    private volatile LgTv tv;
    private volatile boolean running;
    private Thread relayThread;
    private volatile Ws relay;
    private long freshAsked;
    private final java.util.concurrent.atomic.AtomicBoolean freshRunning = new java.util.concurrent.atomic.AtomicBoolean();
    private final AtomicInteger turn = new AtomicInteger();
    private ScheduledExecutorService later;
    private static final List<String> FOLLOW_KEYS = Arrays.asList("ENTER", "UP", "DOWN", "LEFT", "RIGHT", "BACK");

    static void start(Context c, String key) {
        Intent i = new Intent(c, RemoteService.class);
        if (key != null) i.putExtra(EXTRA_KEY, key);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
        else c.startService(i);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        startForeground(1, buildNotification());
        me = this;
        work = Executors.newSingleThreadExecutor();
        later = Executors.newSingleThreadScheduledExecutor();
        String host = getSharedPreferences("os", MODE_PRIVATE).getString("tv_host", readAsset("lg-host.txt", ""));
        tv = new LgTv(host, readAsset("lg-key.txt", ""), readAsset("lg-pairing.json", "{}"));
        work.execute(() -> { boolean up = tv.warm(); Log.i(TAG, "TV line " + (up ? "ready" : "NOT ready")); if (up) rememberMac(); else findTv(); });
        android.content.IntentFilter onOff = new android.content.IntentFilter(Intent.ACTION_SCREEN_OFF);
        onOff.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(screen, onOff);
        Typing.refresh(this, true);   // the server's list (typing roads, profile names) is fetched right away, not at the first need
        later.scheduleAtFixedRate(this::ytCheck, 30, 15, TimeUnit.SECONDS);
        later.scheduleAtFixedRate(this::pauseWatch, 60, 60, TimeUnit.SECONDS);
        running = true;
        relayThread = new Thread(this::relayLoop, "os-relay");
        relayThread.setDaemon(true);
        relayThread.start();
    }

    /** Keeps one line open to our server. Presses from the phone remote arrive on it. Reconnects by itself. */
    private void relayLoop() {
        String token = readAsset("relay-token.txt", "");
        long wait = 1000;
        while (running) {
            Ws line = null;
            try {
                final CountDownLatch closed = new CountDownLatch(1);
                line = Ws.connect(RELAY_URL + "?t=" + token, 8000, new Ws.Listener() {
                    public void onText(String text) {
                        if (text.equals("pong") || text.startsWith("tv:")) return;
                        final long t0 = SystemClock.elapsedRealtime();
                        work.execute(() -> handle(text, t0));
                    }
                    public void onClosed(String why) { closed.countDown(); }
                });
                relay = line;
                Log.i(TAG, "phone line ready");
                later.execute(() -> tell(stateLine()));   // the phone's Power button shows whether the TV is on
                wait = 1000;
                work.execute(() -> { if (tv.warm()) rememberMac(); else findTv(); });
                while (running && line.isOpen()) {
                    if (closed.await(20, TimeUnit.SECONDS)) break;
                    if (SystemClock.elapsedRealtime() - line.lastRx > 65000) { Log.w(TAG, "phone line went silent"); break; }
                    synchronized (line) { line.ping(); }
                }
            } catch (InterruptedException e) {
                break;
            } catch (Exception e) {
                Log.w(TAG, "phone line: " + e);
            }
            if (line != null) line.close();
            if (!running) break;
            try { Thread.sleep(wait); } catch (InterruptedException e) { break; }
            wait = Math.min(wait * 2, 15000);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.hasExtra(EXTRA_KEY)) {
            final String key = intent.getStringExtra(EXTRA_KEY);
            final long t0 = SystemClock.elapsedRealtime();
            work.execute(() -> handle(key, t0));
        }
        return START_STICKY;
    }

    /** One remote press. Names match the buttons on the phone remote. */
    void handle(String key, long t0) {
        boolean ok;
        // Every real press starts a new "turn". Follow-up presses that belong to an older turn are dropped,
        // so the moment anyone touches the remote, the app keeps its hands off.
        final int mine = key.equals("WARM") || key.equals("FRESH") || key.startsWith("FIND") || key.startsWith("WHO ") || key.equals("BOOT") ? turn.get() : turn.incrementAndGet();
        if (!key.equals("WARM") && !key.equals("BOOT") && !key.startsWith("FIND") && !key.startsWith("WHO ")) lastPress = SystemClock.elapsedRealtime();
        if (key.startsWith("WHO ")) { who(key.substring(4).trim(), mine); return; }
        if (key.startsWith("ALERT ")) { alert(key.substring(6).trim()); return; }
        if (key.equals("ALERTDONE")) {
            // Got it was pressed on a phone: the TV goes back to what was on before too.
            boolean back = alertDone(true);
            MainActivity pg = MainActivity.me;
            if (pg != null) pg.alertClosed(back);
            return;
        }
        if (key.startsWith("SHOW ")) {
            // A page of Our Screen itself, asked for from the phone: a live channel that plays inside Our Screen (DR).
            // Only our own pages: the path is put behind Our Screen's own address, nothing else can be opened this way.
            String path = key.substring(5).trim();
            ok = path.startsWith("/") && !path.contains("//") && !path.contains(":") && !path.contains("..");
            if (ok) {
                try {
                    Intent i = new Intent(this, MainActivity.class);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    i.putExtra("path", path);
                    startActivity(i);
                } catch (Exception e) { ok = false; }
            }
            Log.i(TAG, "press SHOW " + path + " ok=" + ok);
            return;
        }
        if (key.equals("BOOT")) {
            // The Fire Stick itself was started (power cut, update): Our Screen comes up by itself, after Amazon's own home screen has settled.
            later.schedule(() -> Log.i(TAG, "stick started: showing Our Screen ok=" + goHome()), 20, TimeUnit.SECONDS);
            return;
        }
        if (key.equals("FIND") || key.startsWith("FIND ")) {
            // The Search page of the phone app .
            // The same words go into Our Screen's Search on the TV, but ONLY while Our Screen itself is what the TV shows.
            // While a film runs in another app nothing happens, so a search on the phone never types into a film.
            MainActivity page = MainActivity.me;
            ok = MainActivity.front && page != null && page.type(key.length() > 5 ? key.substring(5) : "");
            Log.i(TAG, "press FIND ok=" + ok);
            return;
        }
        if (key.startsWith("OPEN ")) {
            // Play pressed on the phone: open the show in its streaming app.
            ok = Launch.open(this, key.substring(5));
            Log.i(TAG, "press OPEN ok=" + ok + " ms=" + (SystemClock.elapsedRealtime() - t0));
            if (ok) { followUps(key.substring(5), mine); watchUnavailable(key.substring(5), mine); }
            return;
        }
        if (key.equals("FRESH")) { fresh(); return; }
        if (key.startsWith("SKIP ")) {
            // Exactly 15 seconds back or forward in whatever is playing. If the app does not take jumps, the old button is pressed instead.
            int secs = 0;
            try { secs = Integer.parseInt(key.substring(5).trim()); } catch (Exception e) { }
            String r = secs == 0 ? "nothing" : MediaListener.skip(this, secs);
            if (!r.equals("ok")) ok = tv.button(secs < 0 ? "REWIND" : "FASTFORWARD"); else ok = true;
            Log.i(TAG, "press SKIP " + secs + " result=" + r + " ok=" + ok);
            return;
        }
        if (key.equals("HOLD")) {
            // A one-second hold on the phone remote's pad: the same as holding OK on a poster (Not for me, Not now, Remove forever).
            MainActivity page = MainActivity.me;
            ok = MainActivity.front && page != null && page.hold();
            Log.i(TAG, "press HOLD ok=" + ok);
            return;
        }
        if (key.equals("TYPE") || key.startsWith("TYPE ")) { type(key.length() > 5 ? key.substring(5) : ""); return; }
        if (key.equals("PREV")) {
            ok = Launch.previous(this);
            if (!ok) say("Nothing to flip back to yet. Play something from Our Screen first.");
            Log.i(TAG, "press PREV ok=" + ok);
            return;
        }
        if (key.startsWith("AFTER ")) {
            // Play pressed on the TV page: the page already opened the show, only the follow-up presses are left.
            followUps(key.substring(6), mine);
            watchUnavailable(key.substring(6), mine);
            return;
        }
        if (key.equals("POWER")) { power(); return; }
        // A press that had to wait more than 4 seconds (the TV line was down and only now came back) is old news:
        // it is dropped, never played out late.
        if (SystemClock.elapsedRealtime() - t0 > 4000 && STALE_KEYS.contains(key)) { Log.i(TAG, "press " + key + " dropped, it waited too long"); return; }
        switch (key) {
            case "BACK": ok = backOrReturn(); break;
            case "UP": case "DOWN": case "LEFT": case "RIGHT": case "REWIND": case "MUTE":
                ok = tv.button(key); break;
            case "OK": ok = tv.button("ENTER"); break;
            case "FORWARD": ok = tv.button("FASTFORWARD"); break;
            case "VOLUP": ok = tv.button("VOLUMEUP"); break;
            case "VOLDOWN": ok = tv.button("VOLUMEDOWN"); break;
            case "PLAYPAUSE": ok = mediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE); break;
            case "HOME": ok = goHome(); break;
            case "WARM": ok = tv.warm(); break;
            default: Log.w(TAG, "unknown press: " + key); ok = false;
        }
        Log.i(TAG, "press " + key + " ok=" + ok + " ms=" + (SystemClock.elapsedRealtime() - t0));
        if (!ok && STALE_KEYS.contains(key)) later.execute(this::findTv);   // the TV did not answer: perhaps it has a new address
    }

    private static final List<String> STALE_KEYS = Arrays.asList("UP", "DOWN", "LEFT", "RIGHT", "OK", "BACK", "REWIND", "FORWARD", "VOLUP", "VOLDOWN", "MUTE");

    // ---- A paused show turns the TV off after 30 minutes (
    // the rule being the Fire Stick's own sleep after 30 minutes untouched). Streaming apps can keep the stick awake while paused,
    // so Our Screen watches: the app on screen has a paused show, it has not moved, and no phone-remote press came for 30 minutes.
    // Then the TV is switched off through the TV line, the same as the Power button. Play, a jump, or another app resets the clock.
    private static final long PAUSE_LIMIT = 30L * 60 * 1000;
    private volatile long lastPress = SystemClock.elapsedRealtime();
    private volatile long pausedSince = 0;
    private volatile String pausedKey = "";
    private void pauseWatch() {
        try {
            android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
            if (pm == null || !pm.isInteractive() || tvWasOff) { pausedKey = ""; pausedSince = 0; return; }
            String fp = FreshService.frontPackage();
            String k = fp.length() == 0 || fp.equals(getPackageName()) ? "" : MediaListener.pausedKey(this, fp);
            long now = SystemClock.elapsedRealtime();
            if (k.length() == 0) { pausedKey = ""; pausedSince = 0; return; }
            if (!k.equals(pausedKey)) { pausedKey = k; pausedSince = now; return; }
            if (now - pausedSince < PAUSE_LIMIT || now - lastPress < PAUSE_LIMIT) return;
            pausedKey = ""; pausedSince = 0;
            boolean ok = tv.turnOff();
            Log.i(TAG, "paused for 30 minutes in " + fp + ": TV off ok=" + ok);
        } catch (Exception e) { Log.w(TAG, "pause watch: " + e); }
    }

    // ---- Power () ----
    private void power() {
        android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
        boolean awake = pm != null && pm.isInteractive();
        if (awake && !tvWasOff) {
            say("Turning the TV off…");
            boolean ok = tv.turnOff();
            Log.i(TAG, "press POWER: TV off ok=" + ok);
            if (!ok) say("The TV did not answer. Try the LG remote.");
            return;
        }
        // The TV is off and the stick sleeps. Waking the stick wakes the TV over the HDMI cable; a Wake-on-LAN packet to the TV helps too.
        say("Turning the TV on…");
        try {
            android.os.PowerManager.WakeLock wl = pm.newWakeLock(android.os.PowerManager.SCREEN_BRIGHT_WAKE_LOCK | android.os.PowerManager.ACQUIRE_CAUSES_WAKEUP, "ourscreen:power");
            wl.acquire(5000);
        } catch (Exception e) { Log.w(TAG, "wake failed: " + e); }
        boolean wol = wakeOnLan();
        Log.i(TAG, "press POWER: TV on asked (wake-on-lan sent: " + wol + ")");
        // Found in testing: waking the stick alone leaves the TV off, but a key press on the woken stick (Home) makes it
        // tell the TV over the HDMI cable to come on. The helper presses Home, the same way it already presses keys for Fresh start.
        later.schedule(() -> {
            FreshService f = FreshService.me;
            boolean ok = f != null && f.performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_HOME);
            Log.i(TAG, "press POWER: Home pressed on the woken stick ok=" + ok);
        }, 1000, TimeUnit.MILLISECONDS);
        // Home leaves Amazon's own menu on screen; Our Screen comes back on top.
        later.schedule(() -> Log.i(TAG, "press POWER: showing Our Screen ok=" + goHome()), 3500, TimeUnit.MILLISECONDS);
    }

    /** The TV's network card number, read while the TV answers, so a Wake-on-LAN packet can switch it on later. */
    private void rememberMac() {
        try {
            LgTv t = tv;
            if (t == null) return;
            java.io.BufferedReader r = new java.io.BufferedReader(new java.io.FileReader("/proc/net/arp"));
            String line;
            while ((line = r.readLine()) != null) {
                String[] p = line.trim().split("\\s+");
                if (p.length >= 4 && p[0].equals(t.host()) && p[3].matches("([0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}") && !p[3].equals("00:00:00:00:00:00")) {
                    getSharedPreferences("os", MODE_PRIVATE).edit().putString("tv_mac", p[3]).apply();
                    Log.i(TAG, "TV network card noted");
                    break;
                }
            }
            r.close();
        } catch (Exception e) { Log.w(TAG, "could not note the TV's network card: " + e); }
    }

    private boolean wakeOnLan() {
        String mac = getSharedPreferences("os", MODE_PRIVATE).getString("tv_mac", "");
        if (mac.length() != 17) return false;
        try (java.net.DatagramSocket ds = new java.net.DatagramSocket()) {
            byte[] m = new byte[6];
            String[] hx = mac.split(":");
            for (int i = 0; i < 6; i++) m[i] = (byte) Integer.parseInt(hx[i], 16);
            byte[] pkt = new byte[102];
            for (int i = 0; i < 6; i++) pkt[i] = (byte) 0xff;
            for (int i = 6; i < 102; i++) pkt[i] = m[(i - 6) % 6];
            ds.setBroadcast(true);
            ds.send(new java.net.DatagramPacket(pkt, pkt.length, java.net.InetAddress.getByName("255.255.255.255"), 9));
            return true;
        } catch (Exception e) { Log.w(TAG, "wake-on-lan failed: " + e); return false; }
    }

    private volatile long lastFind;

    /**
     * The TV did not answer: perhaps the Wi-Fi gave it a new address (or none was set yet). Asks the network where the
     * LG TV is and uses the new address from then on. At most once every 10 minutes; a TV that is simply off changes nothing.
     */
    private void findTv() {
        long now = SystemClock.elapsedRealtime();
        if (lastFind != 0 && now - lastFind < 600000) return;
        lastFind = now;
        String found = null;
        try (java.net.DatagramSocket ds = new java.net.DatagramSocket()) {
            ds.setSoTimeout(1000);
            byte[] q = ("M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: \"ssdp:discover\"\r\nMX: 2\r\nST: urn:lge-com:service:webos-second-screen:1\r\n\r\n").getBytes("UTF-8");
            ds.send(new java.net.DatagramPacket(q, q.length, java.net.InetAddress.getByName("239.255.255.250"), 1900));
            long end = now + 3500;
            byte[] buf = new byte[2048];
            while (found == null && SystemClock.elapsedRealtime() < end) {
                java.net.DatagramPacket p = new java.net.DatagramPacket(buf, buf.length);
                try { ds.receive(p); } catch (java.net.SocketTimeoutException e) { continue; }
                String r = new String(p.getData(), 0, p.getLength(), "UTF-8").toLowerCase();
                if (r.contains("webos-second-screen")) found = p.getAddress().getHostAddress();
            }
        } catch (Exception e) { Log.w(TAG, "looking for the TV failed: " + e); }
        LgTv old = tv;
        if (found == null || old == null || found.equals(old.host())) { Log.i(TAG, "looking for the TV: " + (found == null ? "no answer" : "same address")); return; }
        getSharedPreferences("os", MODE_PRIVATE).edit().putString("tv_host", found).apply();
        tv = new LgTv(found, readAsset("lg-key.txt", ""), readAsset("lg-pairing.json", "{}"));
        old.shutdown();
        Log.i(TAG, "the TV has a new address: " + found);
    }

    /**
     * Some streaming apps only open the show's page and wait for one more press on their own Play button.
     * The server can ask for that press in the description: "k":[{"w":7000,"key":"ENTER","quiet":1}, ...]
     *   w = how long to wait after the step before (milliseconds), key = which button,
     *   quiet = 1 means: only press if nothing is playing yet (so a video that already started is never paused).
     * The server decides all of it, so timings can be tuned without installing a new app.
     */
    private void followUps(String json, final int mine) {
        try {
            JSONArray steps = new JSONObject(json).optJSONArray("k");
            if (steps == null) return;
            long at = 0;
            for (int i = 0; i < steps.length() && i < 6; i++) {
                JSONObject s = steps.getJSONObject(i);
                at += Math.max(500, Math.min(s.optLong("w", 5000), 30000));
                final String name = s.optString("key", "ENTER");
                final boolean quiet = s.optInt("quiet", 1) == 1;
                // Optional checks: press only on this exact screen ("act") and only when the
                // highlighted item has this id ("fid") and is at least this wide ("fw"). Anything else on screen: no press.
                final String act = s.optString("act", ""), fid = s.optString("fid", "");
                final int fw = s.optInt("fw", 0);
                if (!FOLLOW_KEYS.contains(name)) continue;
                later.schedule(() -> {
                    if (turn.get() != mine) { Log.i(TAG, "follow-up dropped, a button was pressed"); return; }
                    if (quiet && soundPlaying()) { Log.i(TAG, "follow-up skipped, already playing"); return; }
                    if (act.length() > 0 && !act.equals(FreshService.lastScreenClass)) { Log.i(TAG, "follow-up skipped, screen is " + FreshService.lastScreenClass); return; }
                    if (fid.length() > 0 && !FreshService.focusedIs(fid, fw)) { Log.i(TAG, "follow-up skipped, " + fid + " is not highlighted"); return; }
                    work.execute(() -> Log.i(TAG, "follow-up " + name + " ok=" + tv.button(name)));
                }, at, TimeUnit.MILLISECONDS);
            }
        } catch (Exception e) {
            Log.w(TAG, "follow-ups failed: " + e);
        }
    }

    /**
     * "Content is not available" (a title listed on a service that no longer has it).
     * For 40 seconds after Play, while the opened app is on screen and nothing has been pressed, read the screen. If the app says the
     * title is not available, tell the server ("na:<kind>:<id>:<service>"), which stops showing it on that service for a week, and tell the phone.
     */
    private void watchUnavailable(String json, final int mine) {
        try {
            JSONObject o = new JSONObject(json);
            final String pkg = o.optString("p", ""), tid = o.optString("tid", ""), sid = o.optString("sid", ""), svcName = o.optString("svc", "The app");
            if (pkg.length() == 0 || !tid.matches("(movie|tv):\\d+") || sid.length() == 0) return;
            final java.util.concurrent.atomic.AtomicBoolean done = new java.util.concurrent.atomic.AtomicBoolean();
            for (long at : new long[] { 5000, 8000, 12000, 16000, 22000, 30000, 40000 }) {
                later.schedule(() -> {
                    if (done.get() || turn.get() != mine) return;
                    if (!pkg.equals(FreshService.frontPackage())) return;
                    String t = FreshService.screenText();
                    boolean gone = t.contains("not available") || t.contains("unavailable") || t.contains("no longer available") || t.contains("isn't available") || t.contains("is not available");
                    if (!gone || !done.compareAndSet(false, true)) return;
                    Log.i(TAG, "unavailable: " + svcName + " says " + tid + " is not available");
                    tell("na:" + tid + ":" + sid);
                    say(svcName + " doesn't have this one anymore. Our Screen won't show it there for the next week.");
                }, at, TimeUnit.MILLISECONDS);
            }
        } catch (Exception e) { Log.w(TAG, "unavailable watch: " + e); }
    }

    /**
     * Fresh start from the phone. If something is playing, the first press only asks; a second press within
     * 12 seconds really does it. So a slip of the thumb never stops a show.
     */
    private void fresh() {
        long now = SystemClock.elapsedRealtime();
        if (freshRunning.get()) { say("Fresh start is already running."); return; }
        if (soundPlaying() && now - freshAsked > 12000) {
            freshAsked = now;
            say("Something is playing. Press Fresh start again to stop everything.");
            return;
        }
        freshAsked = 0;
        final FreshService helper = FreshService.me;
        if (helper == null) { say("Fresh start is switched off on the Fire Stick."); return; }
        if (!freshRunning.compareAndSet(false, true)) return;
        // Runs on its own thread, so the remote keeps working. Any press on the remote stops it after the app it is on.
        final int mine = turn.get();
        new Thread(() -> {
            try {
                say("Fresh start is running. It takes about a minute.");
                if (!tvKey("WARM")) { say("Fresh start needs the TV to be on. Nothing was changed."); return; }
                String result = helper.cleanAll(FreshService.apps(this), () -> turn.get() != mine, this::tvKey);
                if (turn.get() == mine) goHome();
                say(result);
            } catch (Exception e) {
                Log.w(TAG, "fresh start failed: " + e);
                say("Fresh start stopped early. Nothing was harmed.");
            } finally {
                freshRunning.set(false);
            }
        }, "os-fresh").start();
    }

    /**
     * Back on the phone remote. Now it is always an ordinary Back, one step, in whatever is showing
     * (the rule: Back always goes ONE step back). See Back. Home is the button
     * that returns to Our Screen.
     */
    private boolean backOrReturn() {
        String opened = Launch.openedPkg(this);
        if (opened.length() > 0 && !MainActivity.front) {
            String showing = FreshService.frontPackage();
            Log.i(TAG, "back: showing=" + showing + " opened=" + opened);
            if (showing.length() == 0 || showing.equals(opened)) {
                // THE RULE: Back always goes ONE step back. See Back.
                if (Back.staysInApp(this, opened)) { Log.i(TAG, "back: left to " + opened + " (the rule: always the app's own Back)"); return tv.button("BACK"); }
                return Launch.showOurScreen(this);
            }
        }
        return tv.button("BACK");
    }

    // ---- The TV is switched on: Our Screen opens by itself ----
    // Seen in testing: when the TV goes off the Fire Stick falls asleep at once (SCREEN_OFF); when the LG remote turns the TV on,
    // the stick wakes within a second (SCREEN_ON). So: awake again after having slept = the TV was just turned on.
    private volatile boolean tvWasOff;
    private volatile long offAt;
    private volatile String pausedAtOff = "";
    private final android.content.BroadcastReceiver screen = new android.content.BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            String a = i == null ? "" : String.valueOf(i.getAction());
            if (Intent.ACTION_SCREEN_OFF.equals(a)) {
                tvWasOff = true;
                offAt = SystemClock.elapsedRealtime();
                later.execute(() -> tell("st:off"));   // tells the phone: the TV is off
                // A film paused in its app when the screen went dark (the stick also dozes off by itself after a while)?
                String fp = FreshService.frontPackage();
                pausedAtOff = fp.length() > 0 && !fp.equals(c.getPackageName()) && MediaListener.watching(c, fp) ? fp : "";
                Log.i(TAG, "TV off, the stick sleeps" + (pausedAtOff.length() > 0 ? " (a film is paused in " + pausedAtOff + ")" : ""));
                return;
            }
            if (!Intent.ACTION_SCREEN_ON.equals(a)) return;
            Log.i(TAG, "TV on (had been off: " + tvWasOff + ")");
            later.schedule(() -> tell("st:on"), 800, TimeUnit.MILLISECONDS);   // tells the phone: the TV is on
            if (!tvWasOff) return;
            tvWasOff = false;
            // Back within the hour to a film that was paused: the film stays, so Play can be pressed.
            if (pausedAtOff.length() > 0 && SystemClock.elapsedRealtime() - offAt < 3600000) { Log.i(TAG, "TV on: the paused film stays"); pausedAtOff = ""; return; }
            pausedAtOff = "";
            later.schedule(() -> Log.i(TAG, "TV on: showing Our Screen ok=" + goHome()), 1500, TimeUnit.MILLISECONDS);
        }
    };

    // ---- "Who's watching?" ----
    private final AtomicInteger whoRun = new AtomicInteger();
    private String whoSaid = "";

    /**
     * Called after an app was opened through Our Screen. Only for apps the server's list marks with "who" (the profile name to pick),
     * which are only apps whose profile screen the helper can READ. For up to 45 seconds it looks at the screen; when it reads the
     * "who's watching" title AND reads that the highlighted profile is exactly the wanted one, twice in a row, it presses OK once.
     * In every other case it presses nothing. The moment anyone touches either remote, it stops.
     */
    private void who(final String pkg, final int mine) {
        final JSONObject how = Typing.forApp(this, pkg);
        final String want = how == null ? "" : how.optString("who", "");
        if (want.length() == 0) return;
        final String title = how.optString("whoTitle", "who's watching");
        final long t0 = SystemClock.elapsedRealtime();
        final int id = whoRun.incrementAndGet();
        whoSaid = "";
        Log.i(TAG, "who: looking for the profile screen of " + pkg + " (wanted: " + want + ")");
        later.schedule(new Runnable() {
            int sure = 0;
            public void run() {
                try {
                    if (whoRun.get() != id || turn.get() != mine) { Log.i(TAG, "who: stopped, something else was pressed or opened"); return; }
                    // Paramount+ needed 38 seconds from a cold start to show its profile screen, so the look lasts 90 seconds
                    // ("whoWait" in the server's list can change that per app).
                    if (SystemClock.elapsedRealtime() - t0 > Math.max(10, Math.min(how.optInt("whoWait", 90), 180)) * 1000L) { Log.i(TAG, "who: no profile screen in " + pkg + " (last read: " + whoSaid + ")"); return; }
                    FreshService h = FreshService.me;
                    if (h == null) return;
                    if (h.keyAt > t0) { Log.i(TAG, "who: a button was pressed by hand, hands off"); return; }
                    String r = h.readWho(pkg, title, want);
                    if (r.equals("match")) {
                        if (++sure >= 2) {
                            boolean ok = tvKey("ENTER");
                            Log.i(TAG, "who: \"" + want + "\" is highlighted in " + pkg + ", pressed OK ok=" + ok);
                            return;
                        }
                        later.schedule(this, 400, TimeUnit.MILLISECONDS);
                        return;
                    }
                    sure = 0;
                    if (!r.equals(whoSaid)) { whoSaid = r; Log.i(TAG, "who: " + pkg + " reads " + r); }
                    later.schedule(this, 1200, TimeUnit.MILLISECONDS);
                } catch (Exception e) {
                    Log.w(TAG, "who failed: " + e);
                }
            }
        }, 1500, TimeUnit.MILLISECONDS);
    }

    private long typeToldAt;
    private java.util.concurrent.ScheduledFuture<?> typeLater;

    /**
     * Typing on the phone. The phone sends the WHOLE text every time a letter changes, so what the TV shows always
     * matches what the phone shows, even if a message gets lost on the way.
     *   Our Screen in front: the text goes into Our Screen's own Search and the results follow.
     *   Another app in front: the helper puts the text into that app's text box, if it has one it can reach.
     * Password boxes are refused on purpose: a password never travels through the phone remote.
     */
    private void type(String text) {
        String r;
        MainActivity page = MainActivity.me;
        if (MainActivity.front && page != null) r = page.type(text) ? "ok" : "nobox";
        else {
            final String pkg = FreshService.frontPackage();
            final JSONObject how = Typing.forApp(this, pkg);
            if (typeLater != null) typeLater.cancel(false);
            // Also a film paused part-way counts as being watched. YouTube is marked "pausedOk" in the
            // server's list: its search screen keeps an old paused video in the background, and searching is what one does there.
            if (Typing.isLink(how) && (soundPlaying() || (!how.optBoolean("pausedOk", false) && MediaListener.watching(this, pkg)))) {
                // A search link would throw the app off the film to its search page (typing must never abandon what is
                // being watched). The phone shows the results itself, so nothing happens on the TV.
                Log.i(TAG, "type: " + pkg + " is playing, the TV is left alone");
                return;
            }
            if (Typing.isLink(how)) {
                // This app takes a search as a link. Send the words when typing pauses, not for every letter.
                final String words = text.trim();
                if (words.length() > 0) typeLater = later.schedule(() -> {
                    boolean ok = Launch.quiet(this, Typing.linkFor(pkg, how, words));
                    Log.i(TAG, "type by link in " + pkg + " letters=" + words.length() + " ok=" + ok);
                }, 700, TimeUnit.MILLISECONDS);
                r = "ok";
            } else {
                FreshService h = FreshService.me;
                r = h == null ? "off" : h.typeText(text, how == null ? null : how.optJSONObject("grid"), name -> tv.button(name));
            }
        }
        Log.i(TAG, "type letters=" + text.length() + " result=" + r);
        // Another app took the words (a search link or its own text box): tell the phone. Our Screen's own page answers for itself.
        if (r.equals("ok") && !(MainActivity.front && page != null)) ackTv();
        if (r.equals("ok")) return;
        long now = SystemClock.elapsedRealtime();
        if (now - typeToldAt < 6000) return;   // say it once, not for every letter
        typeToldAt = now;
        // Since the phone shows the results itself, so "no text box on the TV" is no longer worth a message.
        if (r.equals("password")) say("Passwords are never sent from the phone.");
    }

    /** One real button press through the TV, done in line with the presses from the phone (never two at once). */
    private boolean tvKey(String name) {
        try {
            return work.submit(() -> "WARM".equals(name) ? tv.warm() : tv.button(name)).get(6, TimeUnit.SECONDS);
        } catch (Exception e) {
            Log.w(TAG, "tv key " + name + " failed: " + e);
            return false;
        }
    }

    // ---- Emergency alerts  ----
    // The server sends "ALERT <id>" when a serious warning for their own area (or an earthquake they would feel) comes in.
    // Whatever is on the TV, in any app: the show is paused and Our Screen comes up on the alert screen, with its chime.
    // If the TV is off nothing happens . Got it brings the show back and plays it on.
    private volatile String alertPkg;
    private volatile boolean alertResume;

    private void alert(String id) {
        if (!id.matches("[a-z0-9]{2,24}")) return;
        android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
        if (pm == null || !pm.isInteractive() || tvWasOff) { Log.i(TAG, "alert " + id + ": the TV is off, left alone"); return; }
        String fp = FreshService.frontPackage();
        String title = "";
        boolean resume = false;
        String pkg = null;
        if (fp.length() > 0 && !fp.equals(getPackageName())) {
            pkg = fp;
            String[] np = MediaListener.nowPlaying(this, fp);
            if (np != null) title = np[0];
            resume = MediaListener.pauseApp(this, fp);
        }
        alertPkg = pkg;
        alertResume = resume;
        try {
            Intent i = new Intent(this, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            i.putExtra("path", "/alert?id=" + id + (resume && title.length() > 0 ? "&p=" + android.net.Uri.encode(title) : ""));
            startActivity(i);
        } catch (Exception e) { Log.w(TAG, "alert screen failed: " + e); }
        Log.i(TAG, "alert " + id + " shown over " + (pkg == null ? "Our Screen" : pkg) + " paused=" + resume + " title=" + title);
    }

    /** Got it (on the TV or a phone): back to the app that was on before, playing again. True when another app is being brought back. */
    boolean alertDone(boolean resume) {
        final String p = alertPkg;
        final boolean r = alertResume && resume;
        alertPkg = null;
        alertResume = false;
        if (p == null || !resume) return false;
        work.execute(() -> {
            try {
                Intent li = getPackageManager().getLeanbackLaunchIntentForPackage(p);
                if (li == null) li = getPackageManager().getLaunchIntentForPackage(p);
                if (li == null) return;
                li.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(li);
                Log.i(TAG, "alert done: back to " + p);
                if (r) later.schedule(() -> Log.i(TAG, "alert done: playing again ok=" + MediaListener.playApp(this, p)), 1500, TimeUnit.MILLISECONDS);
            } catch (Exception e) { Log.w(TAG, "alert done failed: " + e); }
        });
        return true;
    }

    /** The running remote service, so the Our Screen page can answer the phone too (see ackTv). */
    static volatile RemoteService me;

    /**
     * Tells the phone "the TV took your words". The phone's typing box then stays in the remote, because the results
     * are on the TV (YouTube, Prime ... or Our Screen's own Search page). Without this answer the phone shows the results itself.
     */
    static void ackTv() {
        RemoteService s = me;
        if (s == null) return;
        Ws l = s.relay;
        if (l == null || !l.isOpen()) return;
        // Never on the main thread: Android refuses network writes there (the review found the ack from Our Screen's page got lost).
        final Ws line = l;
        s.later.execute(() -> { try { synchronized (line) { line.send("ack:tv"); } } catch (Exception e) { Log.w(TAG, "ack failed: " + e); } });
    }

    // ---- YouTube recently watched ----
    // Every 15 seconds: what is YouTube playing? A title seen on two checks in a row (so watched for a while, not a preview)
    // is sent once to the server, which keeps the row "YouTube recently watched" at the bottom of the TV's Home.
    private String ytSeen = "", ytSent = "";
    private void ytCheck() {
        try {
            String[] n = MediaListener.nowPlaying(this, "com.amazon.firetv.youtube");
            String key = n == null ? "" : n[0] + "|" + n[1];
            if (key.length() > 0 && key.equals(ytSeen) && !key.equals(ytSent)) {
                Ws l = relay;
                if (l != null && l.isOpen()) {
                    JSONObject o = new JSONObject();
                    o.put("t", n[0]);
                    o.put("a", n[1]);
                    synchronized (l) { l.send("yt:" + o); }
                    ytSent = key;
                    Log.i(TAG, "youtube watched: " + n[0] + " / " + n[1]);
                }
            }
            ytSeen = key;
        } catch (Exception e) {
            Log.w(TAG, "youtube check failed: " + e);
        }
    }

    /** Sends a short line back to the phone remote, which shows it as a small message. */
    void say(String text) {
        Log.i(TAG, "say: " + text);
        Ws l = relay;
        if (l == null || !l.isOpen()) return;
        try { synchronized (l) { l.send("say:" + text); } } catch (Exception e) { Log.w(TAG, "say failed: " + e); }
    }

    /** Sends a raw line to the server (e.g. "st:on" / "st:off", whether the TV is on). Never on the main thread. */
    void tell(String raw) {
        Ws l = relay;
        if (l == null || !l.isOpen()) return;
        try { synchronized (l) { l.send(raw); } } catch (Exception e) { Log.w(TAG, "tell failed: " + e); }
    }

    /** "st:on" while the TV shows a picture, "st:off" while it is off (the stick sleeps when the TV is off). */
    String stateLine() {
        android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
        return pm != null && pm.isInteractive() && !tvWasOff ? "st:on" : "st:off";
    }

    private boolean soundPlaying() {
        try { return ((AudioManager) getSystemService(AUDIO_SERVICE)).isMusicActive(); } catch (Exception e) { return false; }
    }

    private boolean mediaKey(int code) {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            long now = SystemClock.uptimeMillis();
            am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_DOWN, code, 0));
            am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_UP, code, 0));
            return true;
        } catch (Exception e) {
            Log.w(TAG, "media key failed: " + e);
            return false;
        }
    }

    /** Home on the phone remote always means Our Screen, never Amazon's home. */
    private boolean goHome() {
        try {
            Intent i = new Intent(this, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            i.putExtra("home", true);
            startActivity(i);
            return true;
        } catch (Exception e) {
            Log.w(TAG, "home failed: " + e);
            return false;
        }
    }

    private String readAsset(String name, String fallback) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            return b.toString("UTF-8").trim();
        } catch (Exception e) {
            return fallback;
        }
    }

    private Notification buildNotification() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel("remote", "Our Screen remote", NotificationManager.IMPORTANCE_MIN));
            return new Notification.Builder(this, "remote").setContentTitle("Our Screen").setContentText("Remote is ready").setSmallIcon(R.drawable.mark).build();
        }
        return new Notification.Builder(this).setContentTitle("Our Screen").setContentText("Remote is ready").setSmallIcon(R.drawable.mark).build();
    }

    @Override
    public void onDestroy() {
        running = false;
        try { unregisterReceiver(screen); } catch (Exception e) { }
        if (relayThread != null) relayThread.interrupt();
        if (later != null) later.shutdownNow();
        if (work != null) work.shutdownNow();
        if (tv != null) tv.shutdown();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
