package land.boing.ourscreen;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.util.Log;

import org.json.JSONObject;

import java.util.Iterator;

/**
 * Opens a show or a live channel in a streaming app. The server decides which app and which link (see /api/play),
 * so link formats can change later without installing a new app on the Fire Stick.
 *
 * The description is a small JSON text:
 *   p = app id, n = exact screen inside the app (optional), a = action (optional, default "view"),
 *   d = the link (optional), x = extra text values (optional), f = extra flags (optional),
 *   live = 1 for a live channel (optional).
 * With no link, action or screen it simply opens the app.
 */
class Launch {
    static final String TAG = "OurScreenLaunch";

    static boolean open(Context c, String json) { return start(c, json, true); }

    /** Opens a link without touching the memory of "Previous" and Back (used for typing a search into an app). */
    static boolean quiet(Context c, String json) { return start(c, json, false); }

    private static boolean start(Context c, String json, boolean remember) {
        try {
            JSONObject o = new JSONObject(json);
            String pkg = o.optString("p", "");
            String comp = o.optString("n", "");
            String data = o.optString("d", "");
            String action = o.optString("a", "");
            JSONObject extras = o.optJSONObject("x");
            Intent i;
            if (data.length() == 0 && action.length() == 0 && comp.length() == 0) {
                i = appIntent(c, pkg);
                if (i == null) { Log.w(TAG, "app not found: " + pkg); return false; }
            } else {
                i = new Intent(action.length() > 0 ? action : Intent.ACTION_VIEW);
                if (data.length() > 0) i.setData(Uri.parse(data));
                if (comp.length() > 0) i.setComponent(ComponentName.unflattenFromString(comp));
                else if (pkg.length() > 0) i.setPackage(pkg);
                if (extras != null) {
                    Iterator<String> keys = extras.keys();
                    while (keys.hasNext()) { String k = keys.next(); i.putExtra(k, extras.optString(k)); }
                }
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | o.optInt("f", 0));
            // "pre": the app hangs on its logo when a link starts it cold. Open the plain app first and hand
            // it the link this many milliseconds later. If it asks "Who's watching?", it goes to the title after the profile is picked.
            final int pre = Math.min(o.optInt("pre", 0), 15000);
            if (pre > 0 && data.length() > 0) {
                Intent first = appIntent(c, pkg);
                if (first != null) {
                    first.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    final Context app = c.getApplicationContext();
                    final Intent link = i;
                    try {
                        c.startActivity(first);
                        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                            try { app.startActivity(link); Log.i(TAG, "opened " + link.getData() + " after " + pre + " ms"); }
                            catch (Exception e) { Log.w(TAG, "late link refused: " + e); }
                        }, pre);
                        if (remember) remember(c, o, json);
                        if (remember && !pkg.equals(c.getPackageName())) RemoteService.start(c, "WHO " + pkg);
                        return true;
                    } catch (Exception e) { Log.w(TAG, "plain open failed, trying the link straight away: " + e); }
                }
            }
            try {
                c.startActivity(i);
                Log.i(TAG, "opened " + pkg + " " + data);
                if (remember) remember(c, o, json);
                // "Who's watching?": the background remote looks for the app's profile screen and picks theirs, where it can be read.
                if (remember && pkg.length() > 0 && !pkg.equals(c.getPackageName())) RemoteService.start(c, "WHO " + pkg);
                return true;
            } catch (Exception first) {
                // The exact link was refused: at least open the app itself.
                Log.w(TAG, "link refused, opening the app instead: " + first);
                Intent plain = appIntent(c, pkg);
                if (plain == null) return false;
                plain.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(plain);
                return true;
            }
        } catch (Exception e) {
            Log.w(TAG, "could not open: " + e);
            return false;
        }
    }

    // ---- "Previous": two memories, the thing showing now ("last") and the one before it ("prev") ----

    private static String pkgOf(String json) { try { return new JSONObject(json).optString("p", ""); } catch (Exception e) { return ""; } }
    private static boolean plain(JSONObject o) { return o.optString("d", "").length() == 0 && o.optString("a", "").length() == 0 && o.optString("n", "").length() == 0 && o.optString("page", "").length() == 0; }
    /** Two descriptions mean the same thing when app, link, action and extras are the same. */
    private static String same(JSONObject o) { return o.optString("p") + "|" + o.optString("d") + "|" + o.optString("a") + "|" + String.valueOf(o.optJSONObject("x")) + "|" + o.optString("page"); }

    /**
     * A live channel that plays INSIDE Our Screen (DR, TV2 Nord: pages /live/<id>) counts for "Previous" like a channel in another app.
     * Found in use: Previous from TV2 Nord did not flip back to DR, because those pages were never remembered.
     * Called by MainActivity every time such a page starts loading.
     */
    static void rememberPage(Context c, String path) {
        try {
            JSONObject o = new JSONObject();
            o.put("p", c.getPackageName());
            o.put("page", path);
            o.put("live", 1);
            remember(c, o, o.toString());
        } catch (Exception e) {
            Log.w(TAG, "remember page failed: " + e);
        }
    }

    private static void remember(Context c, JSONObject now, String json) {
        try {
            String pkg = now.optString("p", "");
            if (pkg.length() == 0 || (pkg.equals(c.getPackageName()) && now.optString("page", "").length() == 0)) return;
            SharedPreferences p = c.getSharedPreferences("os", Context.MODE_PRIVATE);
            String lastJson = p.getString("last_json", "");
            JSONObject last = lastJson.length() > 0 ? new JSONObject(lastJson) : null;
            if (last != null && same(last).equals(same(now))) return;
            if (last != null && pkg.equals(last.optString("p"))) {
                // Same app again. A plain open on top of a show (or the other way round, Hulu's two steps) is still the same visit.
                if (plain(now)) return;
                if (plain(last)) { p.edit().putString("last_json", json).apply(); return; }
            }
            p.edit().putString("prev_json", lastJson).putString("last_json", json).apply();
        } catch (Exception e) {
            Log.w(TAG, "remember failed: " + e);
        }
    }

    /**
     * "Previous" works like the last-channel button on an old remote.
     *   - While another app is showing (say one news channel, opened after another): it flips to the one before.
     *     Press again and it flips back. So two channels can be zapped between.
     *   - While Our Screen itself is showing: it goes back to what was watched last.
     * A live channel is tuned in again by its direct address (two channels can live in the same app, like Pluto TV).
     * A show is simply brought back to the front, so it continues exactly where it was if the app is still alive.
     * It only knows things that were opened through Our Screen (Play, News, the phone).
     */
    static boolean previous(Context c) {
        try {
            SharedPreferences p = c.getSharedPreferences("os", Context.MODE_PRIVATE);
            String last = p.getString("last_json", ""), prev = p.getString("prev_json", "");
            // On one of Our Screen's own live channels (DR, TV2 Nord) Previous flips, exactly as it does inside another app.
            boolean home = MainActivity.front && !MainActivity.livePage;
            String json = home ? last : prev;
            if (json.length() == 0) return false;
            JSONObject o = new JSONObject(json);
            boolean ok;
            if (o.optString("page", "").length() > 0) {
                // A live channel inside Our Screen: bring Our Screen up on that page.
                Intent i = new Intent(c, MainActivity.class);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                i.putExtra("path", o.optString("page"));
                c.startActivity(i);
                ok = true;
            } else if (o.optInt("live", 0) == 1) {
                ok = start(c, json, false);
            } else {
                Intent i = appIntent(c, o.optString("p", ""));
                if (i == null) return false;
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
                ok = true;
            }
            if (ok && !home) p.edit().putString("last_json", prev).putString("prev_json", last).apply();
            Log.i(TAG, "previous: " + o.optString("p") + " " + o.optString("d") + (home ? " (from Our Screen)" : " (flip)"));
            return ok;
        } catch (Exception e) {
            Log.w(TAG, "previous failed: " + e);
            return false;
        }
    }

    /** The app that was opened last through Our Screen (a show, a film or a live channel), or "" if nothing was yet. */
    static String openedPkg(Context c) {
        try {
            String last = c.getSharedPreferences("os", Context.MODE_PRIVATE).getString("last_json", "");
            if (last.length() == 0) return "";
            return new JSONObject(last).optString("p", "");
        } catch (Exception e) { return ""; }
    }

    /** Brings Our Screen back to the front on the page it was on (no jump to its first page). */
    static boolean showOurScreen(Context c) {
        try {
            Intent i = new Intent(c, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            return true;
        } catch (Exception e) {
            Log.w(TAG, "could not show Our Screen: " + e);
            return false;
        }
    }

    private static Intent appIntent(Context c, String pkg) {
        if (pkg == null || pkg.length() == 0) return null;
        PackageManager pm = c.getPackageManager();
        Intent i = pm.getLeanbackLaunchIntentForPackage(pkg);
        if (i == null) i = pm.getLaunchIntentForPackage(pkg);
        return i;
    }
}
