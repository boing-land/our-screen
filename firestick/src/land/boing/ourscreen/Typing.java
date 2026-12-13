package land.boing.ourscreen;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Log;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Iterator;

/**
 * How letters from the phone get into OTHER apps. Every streaming app is built differently, so the server keeps
 * a small list (/api/typemap) that says, per app, which road works. The list can grow without a new app here.
 *
 *   { "com.amazon.firebat": { "d": "https://app.primevideo.com/search?phrase={q}" },      a search link
 *     "com.britbox.us.firetv": { "a": "android.intent.action.SEARCH", "x": { "query": "{q}" }, "f": 32768 },
 *     "com.cbs.ott": { "grid": { "space": 0, "del": 1, "ph": "search" } } }                its own letter keys, readable
 *
 * {q} is replaced by what was typed. An app that is not in the list gets the plain roads: a real text box if it has one,
 * else its own letter keys if the helper can read them.
 */
class Typing {
    static final String TAG = "OurScreenType";
    static final String MAP_URL = Config.SERVER + "/api/typemap";
    private static volatile JSONObject map;
    private static volatile long fetchedAt;
    private static volatile boolean fetching;

    /** What the list says about this app, or null. Never waits: the list is refreshed in the background. */
    static JSONObject forApp(Context c, String pkg) {
        JSONObject m = map;
        if (m == null) {
            try { m = new JSONObject(c.getSharedPreferences("os", Context.MODE_PRIVATE).getString("typemap", "{}")); }
            catch (Exception e) { m = new JSONObject(); }
            map = m;
        }
        refresh(c, false);
        return pkg == null || pkg.length() == 0 ? null : m.optJSONObject(pkg);
    }

    static void refresh(final Context c, boolean force) {
        long now = android.os.SystemClock.elapsedRealtime();
        if (fetching || (!force && fetchedAt != 0 && now - fetchedAt < 10 * 60 * 1000)) return;
        fetching = true;
        fetchedAt = now;
        final Context app = c.getApplicationContext();
        Thread t = new Thread(new Runnable() {
            public void run() {
                try {
                    HttpURLConnection h = (HttpURLConnection) new URL(MAP_URL).openConnection();
                    h.setConnectTimeout(6000);
                    h.setReadTimeout(6000);
                    InputStream in = h.getInputStream();
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                    in.close();
                    String text = b.toString("UTF-8");
                    JSONObject fresh = new JSONObject(text);
                    map = fresh;
                    SharedPreferences p = app.getSharedPreferences("os", Context.MODE_PRIVATE);
                    p.edit().putString("typemap", text).apply();
                    Log.i(TAG, "list of typing roads: " + fresh.length() + " apps");
                } catch (Exception e) {
                    fetchedAt = 0;
                    Log.w(TAG, "list of typing roads not fetched: " + e);
                } finally {
                    fetching = false;
                }
            }
        }, "os-typemap");
        t.setDaemon(true);
        t.start();
    }

    /** What the list says about the Back button in this app: "home" (Back goes to Our Screen there) or "" (the rule: Back is the app's own). See Back. */
    static String backMode(Context c, String pkg) {
        JSONObject how = forApp(c, pkg);
        String m = how == null ? "" : how.optString("back", "");
        if (m.length() == 0) {
            JSONObject every = forApp(c, "*");
            if (every != null) m = every.optString("back", "");
        }
        return m;
    }

    static boolean isLink(JSONObject how) { return how != null && (how.has("d") || how.has("a")); }

    /** The description Launch understands, with the typed words filled in. */
    static String linkFor(String pkg, JSONObject how, String words) {
        try {
            JSONObject o = new JSONObject();
            o.put("p", pkg);
            if (how.has("d")) o.put("d", how.getString("d").replace("{q}", Uri.encode(words)));
            if (how.has("a")) o.put("a", how.getString("a"));
            if (how.has("n")) o.put("n", how.getString("n"));
            if (how.has("f")) o.put("f", how.getInt("f"));
            JSONObject x = how.optJSONObject("x");
            if (x != null) {
                JSONObject y = new JSONObject();
                Iterator<String> keys = x.keys();
                while (keys.hasNext()) { String k = keys.next(); y.put(k, x.optString(k).replace("{q}", words)); }
                o.put("x", y);
            }
            return o.toString();
        } catch (Exception e) {
            return "{}";
        }
    }
}
