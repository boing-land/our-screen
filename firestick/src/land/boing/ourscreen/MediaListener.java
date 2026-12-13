package land.boing.ourscreen;

import android.content.ComponentName;
import android.content.Context;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.SystemClock;
import android.service.notification.NotificationListenerService;
import android.util.Log;

import java.util.List;

/**
 * Knows what is playing on the Fire Stick, in whichever streaming app, and can jump in it.
 *
 * Every streaming app tells Android where its video is (position) and which commands it takes. Android shows that
 * only to an app with "notification access". This class exists to hold that access; it never reads a notification.
 * Switched on once from the laptop: cmd notification allow_listener <app id>/land.boing.ourscreen.MediaListener
 */
public class MediaListener extends NotificationListenerService {
    static final String TAG = "OurScreenMedia";

    private static boolean running(int s) { return s == PlaybackState.STATE_PLAYING || s == PlaybackState.STATE_BUFFERING; }
    /** The app is winding back or forward by itself (what a press on the remote's rewind key starts). */
    private static boolean winding(int s) { return s == PlaybackState.STATE_REWINDING || s == PlaybackState.STATE_FAST_FORWARDING; }

    /** The video that is playing, winding or paused right now (in that order), or null. */
    private static MediaController current(Context c) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> all = m.getActiveSessions(new ComponentName(c, MediaListener.class));
            MediaController wind = null, paused = null;
            // A paused or winding show only counts when its app is the one on screen: an old paused session left behind in
            // another app must never be moved by Back 15 / Forward 15.
            String front = FreshService.frontPackage();
            for (MediaController mc : all) {
                PlaybackState st = mc.getPlaybackState();
                if (st == null) continue;
                int s = st.getState();
                if (running(s)) return mc;
                boolean onScreen = front.length() == 0 || front.equals(mc.getPackageName());
                if (winding(s) && wind == null && onScreen) wind = mc;
                if (s == PlaybackState.STATE_PAUSED && paused == null && onScreen) paused = mc;
            }
            return wind != null ? wind : paused;
        } catch (SecurityException e) {
            Log.w(TAG, "no access to what is playing (switch it on from the laptop)");
            return null;
        } catch (Exception e) {
            Log.w(TAG, "could not look at what is playing: " + e);
            return null;
        }
    }

    /**
     * Title and channel of what this app is playing right now, as the app tells Android, or null.
     * Seen in testing: YouTube reports e.g. the video title and channel name while a video plays.
     */
    static String[] nowPlaying(Context c, String pkg) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            for (MediaController mc : m.getActiveSessions(new ComponentName(c, MediaListener.class))) {
                if (!pkg.equals(mc.getPackageName())) continue;
                PlaybackState st = mc.getPlaybackState();
                if (st == null || st.getState() != PlaybackState.STATE_PLAYING || st.getPlaybackSpeed() <= 0f) continue;
                android.media.MediaMetadata md = mc.getMetadata();
                if (md == null || md.getDescription() == null) continue;
                CharSequence t = md.getDescription().getTitle(), a = md.getDescription().getSubtitle();
                if (t == null || t.length() == 0) continue;
                return new String[] { t.toString(), a == null ? "" : a.toString() };
            }
        } catch (Exception e) { }
        return null;
    }

    /**
     * Is something being watched in this app (playing, or paused part-way)? Then typing must not throw it to its search page
     *. A session that only says "playing" at speed 0 with no position (YouTube's search screen) does not count.
     */
    static boolean watching(Context c, String pkg) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            for (MediaController mc : m.getActiveSessions(new ComponentName(c, MediaListener.class))) {
                if (pkg == null || !pkg.equals(mc.getPackageName())) continue;
                PlaybackState st = mc.getPlaybackState();
                if (st == null) continue;
                int s = st.getState();
                if ((s == PlaybackState.STATE_PLAYING || s == PlaybackState.STATE_BUFFERING) && st.getPlaybackSpeed() > 0f) return true;
                if (s == PlaybackState.STATE_PAUSED && st.getPosition() > 0) return true;
            }
        } catch (Exception e) { }
        return false;
    }

    /** Pauses this app if it is playing. True when it was playing, so Got it can play it again (emergency alerts). */
    static boolean pauseApp(Context c, String pkg) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            for (MediaController mc : m.getActiveSessions(new ComponentName(c, MediaListener.class))) {
                if (pkg == null || !pkg.equals(mc.getPackageName())) continue;
                PlaybackState st = mc.getPlaybackState();
                if (st == null || !running(st.getState())) continue;
                mc.getTransportControls().pause();
                return true;
            }
        } catch (Exception e) { Log.w(TAG, "pause for the alert failed: " + e); }
        return false;
    }

    /** Plays this app's paused show again (after Got it on an emergency alert). */
    static boolean playApp(Context c, String pkg) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            for (MediaController mc : m.getActiveSessions(new ComponentName(c, MediaListener.class))) {
                if (pkg == null || !pkg.equals(mc.getPackageName())) continue;
                PlaybackState st = mc.getPlaybackState();
                if (st == null || st.getState() != PlaybackState.STATE_PAUSED) continue;
                mc.getTransportControls().play();
                return true;
            }
        } catch (Exception e) { Log.w(TAG, "play after the alert failed: " + e); }
        return false;
    }

    /** "app:position" when this app has a show paused part-way, else "". The position tells whether it has moved since. */
    static String pausedKey(Context c, String pkg) {
        try {
            MediaSessionManager m = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            for (MediaController mc : m.getActiveSessions(new ComponentName(c, MediaListener.class))) {
                if (pkg == null || !pkg.equals(mc.getPackageName())) continue;
                PlaybackState st = mc.getPlaybackState();
                if (st == null) continue;
                if (st.getState() == PlaybackState.STATE_PAUSED && st.getPosition() > 0) return pkg + ":" + st.getPosition();
            }
        } catch (Exception e) { }
        return "";
    }

    // The last jump. Two quick presses must add up (30 seconds), also before the app has reported its new position.
    private static volatile long lastTo = -1, lastAt = 0;
    private static volatile String lastPkg = "";
    private static volatile boolean lastPaused = false;

    /**
     * Jumps exactly this many seconds (minus = back). Answers "ok", "noseek" (the app does not take jumps),
     * "nothing" (nothing is playing).
     *
     * Found in testing (Peacock): a jump while the show plays opens the app's own seeking mode for about
     * ten seconds. A second jump inside that time is taken as "wind", and the show runs to its start or its end
     * until Play is pressed. A jump while the show is PAUSED never does that (tried four times in a row, five
     * seconds apart). So: pause, jump, play again. A show paused by hand stays paused.
     */
    static String skip(Context c, int seconds) {
        final MediaController mc = current(c);
        if (mc == null) return "nothing";
        PlaybackState st = mc.getPlaybackState();
        if (st == null) return "nothing";
        if ((st.getActions() & PlaybackState.ACTION_SEEK_TO) == 0) return "noseek";
        final MediaController.TransportControls tc = mc.getTransportControls();
        final int s = st.getState();
        final long now = SystemClock.elapsedRealtime();
        String pkg = mc.getPackageName();
        // A second press right after the first: the show is paused only because of our own jump, so go by the first press.
        final boolean chained = lastTo >= 0 && pkg.equals(lastPkg) && now - lastAt < 2500;
        final boolean wasPaused = chained ? lastPaused : s == PlaybackState.STATE_PAUSED;
        long pos;
        if (chained) {
            pos = lastTo + (wasPaused ? 0 : now - lastAt);
        } else {
            pos = st.getPosition();
            if (s == PlaybackState.STATE_PLAYING)
                pos += (long) ((now - st.getLastPositionUpdateTime()) * st.getPlaybackSpeed());
        }
        long to = Math.max(0, pos + seconds * 1000L);
        if (!wasPaused) {
            tc.pause();
            for (int i = 0; i < 12; i++) {   // waits until the app says it is paused, 0.6 s at most
                try { Thread.sleep(50); } catch (InterruptedException e) { break; }
                PlaybackState p = mc.getPlaybackState();
                if (p != null && p.getState() == PlaybackState.STATE_PAUSED) break;
            }
        }
        tc.seekTo(to);
        lastTo = to; lastAt = now; lastPkg = pkg; lastPaused = wasPaused;
        Log.i(TAG, "jump " + seconds + " s in " + pkg + ": " + (pos / 1000) + " -> " + (to / 1000) + " (state " + s + ")");
        // Afterwards the show must be the way it was: playing if it played, paused if it was paused.
        // Peacock starts playing by itself after a jump; other apps may not. Looked at three times in 2.6 seconds.
        new Thread(() -> {
            for (int wait : new int[] {700, 800, 1100}) {
                try { Thread.sleep(wait); } catch (InterruptedException e) { return; }
                if (lastAt != now) return;   // pressed again: that press looks after itself
                try {
                    PlaybackState p = mc.getPlaybackState();
                    int ps = p == null ? PlaybackState.STATE_NONE : p.getState();
                    if (!wasPaused && (ps == PlaybackState.STATE_PAUSED || winding(ps))) {
                        tc.play();
                        Log.i(TAG, "play sent after the jump (the app was in state " + ps + ")");
                    } else if (wasPaused && running(ps)) {
                        tc.pause();
                        Log.i(TAG, "pause sent after the jump (it was paused before)");
                    }
                } catch (Exception e) {
                    return;
                }
            }
        }, "os-jump").start();
        return "ok";
    }
}
