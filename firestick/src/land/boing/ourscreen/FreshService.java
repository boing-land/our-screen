package land.boing.ourscreen;

import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.util.Log;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

import java.util.ArrayList;
import java.util.List;

/**
 * Fresh start, the way that works on a Fire Stick.
 *
 * Amazon lets nobody but its own Settings screen stop an app or empty its cache. So this helper opens that
 * Settings page for each streaming app and has "Force stop" and "Clear cache" pressed there, the same two rows
 * a person would press with the remote.
 *
 * How a press happens (Amazon's rows ignore a "click" from a helper, they only obey the OK button):
 *   1. the helper READS the screen: it must be Amazon's Settings, showing the name of the app we asked for,
 *      with no question box open
 *   2. it moves the highlight to the row and READS again that the highlighted row says exactly
 *      "Force stop" or exactly "Clear cache"
 *   3. only then the OK button is pressed, through the TV, the same road the phone remote uses
 *   4. if a question box opens anyway, it backs out and leaves that app alone
 * It never presses on "Uninstall" or "Clear data" (that one would sign you out of the app).
 *
 * Amazon shows no switch for helpers like this, so it is switched on once from the laptop
 * (build.ps1 -Install does that after every install).
 */
public class FreshService extends AccessibilityService {
    static final String TAG = "OurScreenFresh";
    static final String SETTINGS = "com.amazon.tv.settings.v2";
    static volatile FreshService me;

    interface Stop { boolean now(); }
    /** Presses a real remote button through the TV: "ENTER", "UP" or "DOWN". */
    interface Keys { boolean press(String name); }

    @Override protected void onServiceConnected() {
        me = this;
        // The helper is switched on again by Android after an app update or a restart. The remote line (phone remote, emergency
        // alerts) starts with it, so it never waits for someone to open Our Screen first.
        try { RemoteService.start(this, null); } catch (Exception e) { Log.w(TAG, "could not start the remote: " + e); }
        // Let the helper read the names (ids) of what is on screen, so a follow-up press can check the right item is highlighted.
        try {
            android.accessibilityservice.AccessibilityServiceInfo info = getServiceInfo();
            if (info != null) { info.flags |= android.accessibilityservice.AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS; setServiceInfo(info); }
        } catch (Exception e) { Log.w(TAG, "could not ask for ids: " + e); }
        Log.i(TAG, "helper is on");
    }
    @Override public boolean onUnbind(Intent i) { me = null; return super.onUnbind(i); }
    /** The app whose screen came to the front last, as the Fire Stick itself reported it. */
    static volatile String lastScreenPkg = "";
    /** The screen (activity) that came to the front last, e.g. ABC7's home screen. */
    static volatile String lastScreenClass = "";

    /** All words on the screen right now, in small letters (at most about 4000 characters). "" if the screen cannot be read. */
    static String screenText() {
        StringBuilder sb = new StringBuilder();
        try {
            FreshService f = me;
            if (f == null) return "";
            AccessibilityNodeInfo r = f.getRootInActiveWindow();
            if (r == null) return "";
            java.util.ArrayDeque<AccessibilityNodeInfo> q = new java.util.ArrayDeque<>();
            q.add(r);
            int seen = 0;
            while (!q.isEmpty() && seen < 600 && sb.length() < 4000) {
                AccessibilityNodeInfo n = q.poll();
                seen++;
                if (n == null) continue;
                if (n.getText() != null) sb.append(n.getText()).append(' ');
                if (n.getContentDescription() != null) sb.append(n.getContentDescription()).append(' ');
                for (int i = 0; i < n.getChildCount(); i++) q.add(n.getChild(i));
            }
        } catch (Exception e) { }
        return sb.toString().toLowerCase();
    }

    /** Is the highlighted item on screen the one with this id (and at least this wide)? Used before a follow-up press. */
    static boolean focusedIs(String id, int minWidth) {
        try {
            FreshService f = me;
            if (f == null) return false;
            AccessibilityNodeInfo r = f.getRootInActiveWindow();
            if (r == null) return false;
            // Apps built with Compose (ABC7) do not answer findFocus with the card itself, so walk the screen:
            // an item with this id that is highlighted and wide enough must exist.
            java.util.ArrayDeque<AccessibilityNodeInfo> q = new java.util.ArrayDeque<>();
            q.add(r);
            int seen = 0;
            while (!q.isEmpty() && seen < 600) {
                AccessibilityNodeInfo n = q.poll();
                seen++;
                if (n == null) continue;
                String v = n.getViewIdResourceName();
                if (n.isFocused() && v != null && (v.equals(id) || v.endsWith("/" + id))) {
                    android.graphics.Rect b = new android.graphics.Rect();
                    n.getBoundsInScreen(b);
                    Log.i(TAG, "focus check: " + v + " highlighted, box=" + b.toShortString());
                    if (b.width() >= minWidth) return true;
                }
                for (int i = 0; i < n.getChildCount(); i++) q.add(n.getChild(i));
            }
            Log.i(TAG, "focus check: " + id + " not highlighted (" + seen + " items looked at)");
            return false;
        } catch (Exception e) { return false; }
    }

    @Override public void onAccessibilityEvent(AccessibilityEvent e) {
        try {
            if (e == null || e.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;
            CharSequence p = e.getPackageName(), cl = e.getClassName();
            if (p == null || cl == null) return;
            // Only a real screen of an app counts. Pop-ups, menus and overlays are not a new app in front.
            getPackageManager().getActivityInfo(new android.content.ComponentName(p.toString(), cl.toString()), 0);
            lastScreenPkg = p.toString();
            lastScreenClass = cl.toString();
        } catch (Exception x) {
            // not a real screen: ignore
        }
    }
    @Override public void onInterrupt() { }

    static boolean ready() { return me != null; }

    /** Which app is showing right now, or "" if that cannot be told. */
    static String frontPackage() {
        try {
            FreshService f = me;
            if (f == null) return "";
            AccessibilityNodeInfo root = f.getRootInActiveWindow();
            String read = root == null || root.getPackageName() == null ? "" : root.getPackageName().toString();
            // Some apps (Pluto for one) do not let their screen be read. Then go by which screen came to the front last.
            return read.length() > 0 ? read : lastScreenPkg;
        } catch (Exception e) { Log.w(TAG, "front failed: " + e); return lastScreenPkg; }
    }

    /**
     * The Back button on the Fire Stick remote.
     * By the rule (Back always goes ONE step back) Back is left to
     * whatever app is showing, always. The rule of 4 Dec ("Back from an app returns to Our Screen") is gone; see Back.
     * What is left here only acts for an app the server's list marks "back": "home", and the list marks none.
     */
    @Override
    protected boolean onKeyEvent(android.view.KeyEvent e) {
        try {
            boolean down = e.getAction() == android.view.KeyEvent.ACTION_DOWN;
            // Any button on the real remote: remembered, so the "Who's watching?" helper keeps its hands off once someone acts themselves.
            if (down) keyAt = android.os.SystemClock.elapsedRealtime();
            if (e.getKeyCode() != android.view.KeyEvent.KEYCODE_BACK) return false;
            // Decided once, when the button goes down. The lift (and a held button) follow that decision,
            // so one press is never half ours and half the other app's.
            if (down && e.getRepeatCount() == 0) backOurs = backIsOurs();
            if (!backOurs) return false;
            if (!down) { backOurs = false; Launch.showOurScreen(this); }
            return true;
        } catch (Exception x) {
            return false;
        }
    }

    private boolean backOurs;

    /** When a button on the real Fire Stick remote was last pressed (0 = not since the helper started). */
    volatile long keyAt;

    /**
     * "Who's watching?" screens.
     * Looks at the screen of the app that was just opened and answers:
     *   "match"    the screen carries the title (for example "who's watching") AND the highlighted profile reads exactly the wanted name
     *   "other:.." the title is there, but the highlight reads something else (what it reads follows)
     *   "none"     the screen can be read, and it is not the profile screen
     *   "noread"   nothing on the screen can be read      "notfront" another app is showing
     * It never presses anything. The press (one OK, only on "match", read twice) is done by RemoteService.who().
     * Found in testing: Disney+ can be read (the highlight carries the profile's name); Hulu, Peacock,
     * Netflix and Apple TV show nothing readable, so they are never touched.
     */
    String readWho(String pkg, String title, String want) {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) return "noread";
            if (!pkg.equals(String.valueOf(root.getPackageName()))) return "notfront";
            List<String> all = new ArrayList<>();
            whoCollect(root, all, 0);
            if (all.isEmpty()) return "noread";
            String t = whoNorm(title);
            boolean has = false;
            for (String s : all) if (whoNorm(s).contains(t)) { has = true; break; }
            if (!has) return "none";
            AccessibilityNodeInfo f = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            if (f == null) return "other:(no highlight)";
            List<String> mine = new ArrayList<>();
            whoCollect(f, mine, 0);
            if (mine.isEmpty()) {
                // The highlight itself carries no words (Disney+): take the words of whatever sits in exactly the same place.
                android.graphics.Rect fb = new android.graphics.Rect();
                f.getBoundsInScreen(fb);
                whoSamePlace(root, fb, mine, 0);
            }
            String w = whoNorm(want);
            for (String s : mine) if (whoNorm(s).equals(w)) return "match";
            return "other:" + mine;
        } catch (Exception e) {
            return "noread";
        }
    }

    private static String whoNorm(String s) { return s == null ? "" : s.replace('’', '\'').trim().toLowerCase(java.util.Locale.US); }

    private static void whoCollect(AccessibilityNodeInfo n, List<String> out, int depth) {
        if (n == null || depth > 40 || out.size() > 400) return;
        CharSequence a = n.getText(), b = n.getContentDescription();
        if (a != null && a.length() > 0) out.add(a.toString());
        if (b != null && b.length() > 0) out.add(b.toString());
        for (int i = 0; i < n.getChildCount(); i++) whoCollect(n.getChild(i), out, depth + 1);
    }

    private static void whoSamePlace(AccessibilityNodeInfo n, android.graphics.Rect where, List<String> out, int depth) {
        if (n == null || depth > 40 || out.size() > 40) return;
        android.graphics.Rect r = new android.graphics.Rect();
        n.getBoundsInScreen(r);
        if (r.equals(where)) {
            CharSequence a = n.getText(), b = n.getContentDescription();
            if (a != null && a.length() > 0) out.add(a.toString());
            if (b != null && b.length() > 0) out.add(b.toString());
        }
        for (int i = 0; i < n.getChildCount(); i++) whoSamePlace(n.getChild(i), where, out, depth + 1);
    }

    /** True: this Back press goes to Our Screen. False: it is left to whatever is showing. */
    private boolean backIsOurs() {
        if (MainActivity.front) return false;
        String opened = Launch.openedPkg(this);
        String showing = frontPackage();
        if (opened.length() == 0 || !opened.equals(showing)) { Log.i(TAG, "Back left alone: showing=" + showing + " opened=" + opened); return false; }
        // THE RULE: Back always goes ONE step back. See Back.
        if (Back.staysInApp(this, showing)) { Log.i(TAG, "Back left to " + showing + " (the rule: always the app's own Back)"); return false; }
        Log.i(TAG, "Back from " + showing + ": to Our Screen");
        return true;
    }

    /**
     * Typing from the phone into another app. Two roads, tried in this order:
     *   1. a real text box on the screen (the one in use first, else the first one there is): its text is set to
     *      exactly what the phone shows
     *   2. the app's own letter keys, when the helper can READ them: it presses the key that says "s", then "i"...
     *      It only ever presses a key whose label it has just read. Space and erase keys often carry a picture and
     *      no word, so the server's list says which ones they are for that app ("grid" hints).
     * Answers: "ok", "password" (refused on purpose), "grid" (letter keys it cannot use), "nobox" or "noread".
     */
    String typeText(String text, org.json.JSONObject hints, Keys tvKeys) {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) { Log.i(TAG, "type: screen cannot be read, front=" + lastScreenPkg); return "noread"; }
            String pkg = String.valueOf(root.getPackageName());
            // The same letter keys as a moment ago: no need to read the whole screen again.
            Grid known = grid;
            if (known != null && known.stillThere(pkg)) {
                String says = known.line == null ? null : known.lineNow();
                if (known.line == null || says != null) {
                    known.query = says;
                    known.at = android.os.SystemClock.elapsedRealtime();
                    return typeOnKeys(pkg, known, text, tvKeys);
                }
            }
            grid = null;
            AccessibilityNodeInfo box = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            String how = "in use";
            if (box == null || !box.isEditable()) { box = firstBox(root, 0); how = "first on screen"; }
            if (box != null) {
                if (box.isPassword()) { Log.i(TAG, "type: password box in " + pkg + ", refused"); return "password"; }
                android.os.Bundle b = new android.os.Bundle();
                b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text);
                boolean ok = box.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
                Log.i(TAG, "type: " + pkg + " box=" + box.getClassName() + " id=" + box.getViewIdResourceName() + " (" + how + ") set=" + ok);
                return ok ? "ok" : "nobox";
            }
            Grid g = Grid.read(root, hints);
            if (g == null) {
                // Second look, wider: forget what was remembered about the screen and include the pieces an app marks as
                // "not important" (Paramount+ marks its letter keys that way). Put back as it was afterwards, so Fresh start
                // and Back keep seeing the screen exactly as they were proven with.
                android.accessibilityservice.AccessibilityServiceInfo info = getServiceInfo();
                if (info != null) {
                    int was = info.flags;
                    try {
                        info.flags = was | android.accessibilityservice.AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS;
                        setServiceInfo(info);
                        Thread.sleep(300);
                        root = getRootInActiveWindow();
                        g = root == null ? null : Grid.read(root, hints);
                        if (g != null) { grid = g; return typeOnKeys(pkg, g, text, tvKeys); }
                    } finally {
                        info.flags = was;
                        setServiceInfo(info);
                    }
                }
            }
            if (g == null) {
                int[] seen = new int[2];
                count(root, 0, seen);
                Log.i(TAG, "type: no text box and no readable keys in " + pkg + " (pieces=" + seen[0] + ")");
                return seen[0] <= 6 ? "noread" : "nobox";
            }
            grid = g;
            return typeOnKeys(pkg, g, text, tvKeys);
        } catch (Exception e) {
            Log.w(TAG, "type failed: " + e);
            return "nobox";
        }
    }

    private String gridPkg = "", gridHave = "";
    private long gridAt;
    private boolean gridByFocus;
    private Grid grid;

    /** Brings the app's own search line from what it says now to what the phone says, key by key. */
    private String typeOnKeys(String pkg, Grid g, String text, Keys tvKeys) throws InterruptedException {
        String want = Grid.plain(text);
        long now = android.os.SystemClock.elapsedRealtime();
        String have = g.query;                       // what the app's search line says, when it can be read
        boolean readable = have != null;
        if (!pkg.equals(gridPkg)) gridByFocus = false;
        if (!readable) have = pkg.equals(gridPkg) && now - gridAt < 5 * 60 * 1000 ? gridHave : "";
        int same = 0;
        while (same < have.length() && same < want.length() && have.charAt(same) == want.charAt(same)) same++;
        int erase = have.length() - same;
        String add = want.substring(same);
        if (erase > 0) {
            if (same == 0 && g.clear != null) { if (!press(g.clear, tvKeys)) return "grid"; }
            else if (g.del != null) { for (int n = 0; n < erase; n++) if (!press(g.del, tvKeys)) return "grid"; }
            else { Log.i(TAG, "type: " + pkg + " has no erase key I can read"); return "grid"; }
        }
        int typed = 0;
        for (int n = 0; n < add.length(); n++) {
            char ch = add.charAt(n);
            AccessibilityNodeInfo key = ch == ' ' ? g.space : g.letters.get(ch);
            if (key == null) { Log.i(TAG, "type: no key for a letter, skipped"); continue; }
            if (!press(key, tvKeys)) return "grid";
            typed++;
        }
        gridPkg = pkg; gridHave = want; gridAt = now;
        if (readable && (typed > 0 || erase > 0)) {
            // Read the search line again. If it did not move, this app ignores a helper's "click": use the OK button instead.
            Thread.sleep(250);
            String got = g.lineNow();
            Log.i(TAG, "type: " + pkg + " keys(letters=" + g.letters.size() + ", picture keys=" + g.bare + ") erase=" + erase + " typed=" + typed + " line now " + (got == null ? "unreadable" : (got.equals(want) ? "right" : "letters=" + got.length())) + (gridByFocus ? " (by OK)" : ""));
            if (got != null && got.equals(have) && !gridByFocus) {
                gridByFocus = true;
                g.query = got;
                return typeOnKeys(pkg, g, text, tvKeys);
            }
        } else {
            Log.i(TAG, "type: " + pkg + " keys erase=" + erase + " typed=" + typed);
        }
        return "ok";
    }

    /** One key. Normally a "click" from the helper. For apps that ignore that: highlight the key, check, OK through the TV. */
    private boolean press(AccessibilityNodeInfo key, Keys tvKeys) throws InterruptedException {
        if (!gridByFocus) {
            boolean ok = key.performAction(AccessibilityNodeInfo.ACTION_CLICK);
            Thread.sleep(110);
            return ok;
        }
        key.performAction(AccessibilityNodeInfo.ACTION_FOCUS);
        Thread.sleep(180);
        key.refresh();
        if (!key.isFocused()) { Log.i(TAG, "type: the highlight did not land on the key, nothing pressed"); return false; }
        boolean ok = tvKeys != null && tvKeys.press("ENTER");
        Thread.sleep(220);
        return ok;
    }

    /** An app's own letter keys, as read from the screen right now. */
    static class Grid {
        final java.util.HashMap<Character, AccessibilityNodeInfo> letters = new java.util.HashMap<>();
        AccessibilityNodeInfo space, del, clear;
        /** What the app's search line says ("" when empty), or null when it cannot be read. */
        String query;
        int bare;

        private static class Piece { AccessibilityNodeInfo node; String label = ""; final android.graphics.Rect r = new android.graphics.Rect(); boolean used; }

        /** Lower case, only letters, digits and single spaces: what letter keys can produce. */
        static String plain(String s) {
            StringBuilder b = new StringBuilder();
            for (int n = 0; n < s.length() && b.length() < 80; n++) {
                char ch = Character.toLowerCase(s.charAt(n));
                if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) b.append(ch);
                else if (ch == ' ' && b.length() > 0 && b.charAt(b.length() - 1) != ' ') b.append(' ');
            }
            return b.toString();
        }

        private static void walk(AccessibilityNodeInfo n, int depth, List<Piece> keys, List<Piece> words) {
            if (n == null || depth > 40 || keys.size() + words.size() > 1500) return;
            if (n.isVisibleToUser()) {
                CharSequence t = n.getText() != null ? n.getText() : n.getContentDescription();
                if (n.isClickable() || (t != null && t.length() > 0)) {
                    Piece p = new Piece();
                    p.node = n; n.getBoundsInScreen(p.r);
                    if (t != null) p.label = t.toString();
                    if (n.isClickable()) keys.add(p); else words.add(p);
                }
            }
            for (int i = 0; i < n.getChildCount(); i++) walk(n.getChild(i), depth + 1, keys, words);
        }

        static Grid read(AccessibilityNodeInfo root, org.json.JSONObject hints) {
            List<Piece> keys = new ArrayList<>(), words = new ArrayList<>();
            walk(root, 0, keys, words);
            // A key that carries no word itself takes the word that sits inside it on the screen.
            for (Piece k : keys) {
                if (k.label.length() > 0) continue;
                Piece only = null; int inside = 0;
                for (Piece w : words) if (!w.used && k.r.contains(w.r.centerX(), w.r.centerY()) && w.r.width() <= k.r.width()) { only = w; inside++; }
                if (inside == 1) { k.label = only.label; only.used = true; }
            }
            Grid g = new Grid();
            android.graphics.Rect box = null;
            int keyH = 0, keyW = 0;
            for (Piece k : keys) {
                String l = k.label.trim();
                if (l.length() != 1 || !Character.isLetterOrDigit(l.charAt(0))) continue;
                char ch = Character.toLowerCase(l.charAt(0));
                if (g.letters.containsKey(ch)) continue;
                g.letters.put(ch, k.node);
                if (box == null) box = new android.graphics.Rect(k.r); else box.union(k.r);
                keyH = Math.max(keyH, k.r.height()); keyW = Math.max(keyW, k.r.width());
            }
            Log.i(TAG, "type: read " + root.getPackageName() + " kids=" + root.getChildCount() + " keys=" + keys.size() + " words=" + words.size() + " letter keys=" + g.letters.size());
            if (g.letters.size() < 20 || box == null) return null;
            // Keys with a word on them.
            List<Piece> bare = new ArrayList<>();
            for (Piece k : keys) {
                String l = k.label.trim().toLowerCase();
                boolean near = k.r.left >= box.left - 2 * keyW && k.r.right <= box.right + 2 * keyW && k.r.top >= box.top - 3 * keyH && k.r.bottom <= box.bottom + 3 * keyH;
                if (!near) continue;
                if (l.length() == 0) bare.add(k);
                else if (l.contains("delete") || l.contains("backspace") || l.contains("erase")) g.del = k.node;   // before "space": "backspace" has "space" in it
                else if (l.contains("space")) g.space = k.node;
                else if (l.equals("clear") || l.contains("clear all")) g.clear = k.node;
            }
            // Keys with only a picture: the server's list says which is which, counted from the top left.
            java.util.Collections.sort(bare, new java.util.Comparator<Piece>() {
                public int compare(Piece a, Piece b) { return a.r.top != b.r.top ? a.r.top - b.r.top : a.r.left - b.r.left; }
            });
            g.bare = bare.size();
            if (hints != null) {
                int s = hints.optInt("space", -1), d = hints.optInt("del", -1), c = hints.optInt("clear", -1);
                if (g.space == null && s >= 0 && s < bare.size()) g.space = bare.get(s).node;
                if (g.del == null && d >= 0 && d < bare.size()) g.del = bare.get(d).node;
                if (g.clear == null && c >= 0 && c < bare.size()) g.clear = bare.get(c).node;
            }
            // The search line: the nearest words just above the keys.
            Piece line = null;
            for (Piece w : words) {
                if (w.used || w.r.bottom > box.top + keyH / 2 || w.r.top < box.top - 4 * keyH) continue;
                if (w.r.right < box.left || w.r.left > box.right) continue;
                if (line == null || w.r.bottom > line.r.bottom) line = w;
            }
            // Only trusted for apps the server's list knows (it says what the empty line reads, "ph").
            if (line != null && hints != null) {
                g.line = line.node;
                g.ph = hints.optString("ph", "");
                g.query = g.ph.length() > 0 && g.ph.equalsIgnoreCase(line.label.trim()) ? "" : plain(line.label);
            }
            g.pkg = String.valueOf(root.getPackageName());
            g.at = android.os.SystemClock.elapsedRealtime();
            return g;
        }

        AccessibilityNodeInfo line;
        String ph = "", pkg = "";
        long at;

        /** Reading every key takes a couple of seconds, so the keys are remembered while the same screen stays up. */
        boolean stillThere(String nowPkg) {
            try {
                if (!pkg.equals(nowPkg) || android.os.SystemClock.elapsedRealtime() - at > 90 * 1000) return false;
                AccessibilityNodeInfo a = letters.get('a');
                if (a == null) a = letters.values().iterator().next();
                return a.refresh() && a.isVisibleToUser();
            } catch (Exception e) { return false; }
        }

        /** What the search line says right now (one quick look), or null when it cannot be read. */
        String lineNow() {
            try {
                if (line == null || !line.refresh()) return null;
                CharSequence t = line.getText() != null ? line.getText() : line.getContentDescription();
                String s = t == null ? "" : t.toString();
                return ph.length() > 0 && ph.equalsIgnoreCase(s.trim()) ? "" : plain(s);
            } catch (Exception e) { return null; }
        }
    }

    private static AccessibilityNodeInfo firstBox(AccessibilityNodeInfo n, int depth) {
        if (n == null || depth > 40) return null;
        if (n.isEditable() && n.isVisibleToUser()) return n;
        for (int i = 0; i < n.getChildCount(); i++) {
            AccessibilityNodeInfo hit = firstBox(n.getChild(i), depth + 1);
            if (hit != null) return hit;
        }
        return null;
    }

    /** seen[0] = how many pieces the screen has. */
    private static void count(AccessibilityNodeInfo n, int depth, int[] seen) {
        if (n == null || depth > 40 || seen[0] > 3000) return;
        seen[0]++;
        for (int i = 0; i < n.getChildCount(); i++) count(n.getChild(i), depth + 1, seen);
    }

    /** The apps Fresh start looks after: everything installed by hand, plus Prime Video. */
    static List<String> apps(Context c) {
        List<String> out = new ArrayList<>();
        PackageManager pm = c.getPackageManager();
        for (ApplicationInfo a : pm.getInstalledApplications(0)) {
            if (a.packageName.equals(c.getPackageName())) continue;
            boolean system = (a.flags & (ApplicationInfo.FLAG_SYSTEM | ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0;
            if (system && !FreshStart.ALSO.contains(a.packageName)) continue;
            if (pm.getLeanbackLaunchIntentForPackage(a.packageName) == null && pm.getLaunchIntentForPackage(a.packageName) == null) continue;
            out.add(a.packageName);
        }
        return out;
    }

    /** Goes through the apps one by one. Runs on the caller's thread, a few seconds per app. */
    String cleanAll(List<String> pkgs, Stop stop, Keys keys) {
        int closed = 0, skipped = 0;
        long cleaned = 0;
        PackageManager pm = getPackageManager();
        for (String pkg : pkgs) {
            if (stop != null && stop.now()) { Log.i(TAG, "stopped by a press on the remote"); break; }
            try {
                String label = String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)));
                long got = cleanOne(pkg, label, keys);
                if (got >= 0) { closed++; cleaned += got; } else skipped++;
            } catch (Exception e) {
                skipped++;
                Log.w(TAG, pkg + ": " + e);
            }
        }
        long mb = Math.round(cleaned / (1024.0 * 1024));
        Log.i(TAG, "closed=" + closed + " skipped=" + skipped + " cleaned=" + cleaned);
        if (closed == 0) return "Fresh start could not do its work. Nothing was changed.";
        return "Fresh start done. " + closed + " apps closed" + (mb >= 1 ? ", " + mb + " MB cleaned up" : "") + ".";
    }

    /** One app. Returns the bytes of cache it emptied (0 if there was nothing), or -1 if the app was left alone. */
    private long cleanOne(String pkg, String label, Keys keys) throws InterruptedException {
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION);
        startActivity(i);
        if (!waitForPage(label, 5000)) { Log.w(TAG, label + ": its Settings page did not come up, left alone"); return -1; }

        boolean stopped = press(label, "Force stop", keys);
        Thread.sleep(600);
        if (backOutOfDialog(label)) return -1;

        // how much cache it holds (the number appears a moment after the page)
        String before = "";
        for (int n = 0; n < 12 && before.length() == 0; n++) { before = textOf("cache_size"); if (before.length() == 0) Thread.sleep(150); }
        long had = bytes(before), freed = 0;
        boolean cleared = false;
        if (had > 0) {
            cleared = press(label, "Clear cache", keys);
            Thread.sleep(400);
            if (backOutOfDialog(label)) return stopped ? 0 : -1;
            long now = had;
            for (int n = 0; n < 12 && cleared && now >= had; n++) { Thread.sleep(200); now = bytes(textOf("cache_size")); }
            freed = Math.max(0, had - now);
        }
        Log.i(TAG, label + ": force stop pressed=" + stopped + ", cache " + before + (had > 0 ? " -> " + textOf("cache_size") + " (pressed=" + cleared + ")" : ""));
        return stopped || cleared ? freed : -1;
    }

    private boolean backOutOfDialog(String label) throws InterruptedException {
        if (!dialogOpen()) return false;
        performGlobalAction(GLOBAL_ACTION_BACK);
        Thread.sleep(500);
        Log.w(TAG, label + ": a question box opened, backed out and left the app alone");
        return true;
    }

    private boolean waitForPage(String label, long ms) throws InterruptedException {
        long until = System.currentTimeMillis() + ms;
        while (System.currentTimeMillis() < until) {
            if (onPage(label) && !rows().isEmpty()) return true;
            Thread.sleep(150);
        }
        return false;
    }

    /** True only when Amazon's Settings page for exactly this app is in front and no question box is open. */
    private boolean onPage(String label) {
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null || !SETTINGS.contentEquals(String.valueOf(root.getPackageName()))) return false;
        if (dialogOpen()) return false;
        for (AccessibilityNodeInfo n : root.findAccessibilityNodeInfosByViewId(SETTINGS + ":id/left_pane_title"))
            if (n.getText() != null && label.contentEquals(n.getText())) return true;
        return false;
    }

    private boolean dialogOpen() {
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return false;
        return !root.findAccessibilityNodeInfosByViewId("android:id/alertTitle").isEmpty()
                || !root.findAccessibilityNodeInfosByViewId(SETTINGS + ":id/alertTitle").isEmpty();
    }

    private String textOf(String id) {
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return "";
        for (AccessibilityNodeInfo n : root.findAccessibilityNodeInfosByViewId(SETTINGS + ":id/" + id))
            if (n.getText() != null) return n.getText().toString();
        return "";
    }

    /** One row of the page as it is right now: what it says, and whether the highlight is on it. */
    private static class Row { String text; boolean lit; AccessibilityNodeInfo node; }

    private List<Row> rows() {
        List<Row> out = new ArrayList<>();
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return out;
        for (AccessibilityNodeInfo t : root.findAccessibilityNodeInfosByViewId(SETTINGS + ":id/action_title")) {
            if (t.getText() == null) continue;
            AccessibilityNodeInfo row = t;
            for (int up = 0; up < 4 && row != null && !row.isFocusable(); up++) row = row.getParent();
            if (row == null || !row.isFocusable()) continue;
            Row r = new Row();
            r.text = t.getText().toString(); r.lit = row.isFocused(); r.node = row;
            out.add(r);
        }
        return out;
    }

    /**
     * Moves the highlight to the row with exactly this text, reads that it really is there, then has OK pressed.
     * Every look at the screen is a new one, nothing is remembered from the step before.
     */
    private boolean press(String label, String text, Keys keys) throws InterruptedException {
        if (!"Force stop".equals(text) && !"Clear cache".equals(text)) return false;
        boolean triedDirect = false;
        for (int step = 0; step < 14; step++) {
            if (!onPage(label)) return false;
            List<Row> rows = rows();
            int at = -1, want = -1;
            for (int n = 0; n < rows.size(); n++) { if (rows.get(n).lit) at = n; if (text.equals(rows.get(n).text)) want = n; }
            if (want >= 0 && at == want) {
                // Highlight is on the right row, read just now. Press OK.
                return keys.press("ENTER");
            }
            if (want >= 0 && !triedDirect) {
                // Ask the screen to put the highlight straight on the row. If Amazon ignores that, we walk there below.
                triedDirect = true;
                rows.get(want).node.performAction(AccessibilityNodeInfo.ACTION_FOCUS);
                Thread.sleep(300);
                continue;
            }
            // Walk one row at a time. A row that is not on screen yet is further down.
            if (!keys.press(want >= 0 && at >= 0 && want < at ? "UP" : "DOWN")) return false;
            Thread.sleep(450);
        }
        return false;
    }

    /** "5.55 MB", "0 B", "24.58 kB", "1.2 GB" as bytes. */
    static long bytes(String s) {
        try {
            String[] p = s.trim().split("\\s+");
            double v = Double.parseDouble(p[0].replace(",", ""));
            String u = p.length > 1 ? p[1].toUpperCase() : "B";
            if (u.startsWith("K")) v *= 1024; else if (u.startsWith("M")) v *= 1024 * 1024; else if (u.startsWith("G")) v *= 1024.0 * 1024 * 1024;
            return (long) v;
        } catch (Exception e) { return 0; }
    }
}
