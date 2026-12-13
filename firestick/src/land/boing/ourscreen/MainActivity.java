package land.boing.ourscreen;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Our Screen on the Fire Stick: the /tv page, full screen. */
public class MainActivity extends Activity {
    static final String TAG = "OurScreen";
    static final String HOME_URL = Config.SERVER + "/tv";   // Config.java is written by build.ps1 from server.txt
    WebView web;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        me = this;
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0e0f13"));
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        // The /tv page is drawn 1920 wide. These two make the WebView show all of it, edge to edge.
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " OurScreenTV/0.1");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String scheme = u.getScheme() == null ? "" : u.getScheme();
                // Our own pages load here. Any other web address (a trailer on youtube.com, for one) is handed to the right app instead:
                // a strange page must never run inside Our Screen, where it could reach the bridge.
                String host = u.getHost() == null ? "" : u.getHost();
                if ((scheme.equals("http") || scheme.equals("https")) && host.equals(Uri.parse(HOME_URL).getHost())) return false;
                if (host.endsWith("youtube.com") || host.equals("youtu.be")) { openLink("com.amazon.firetv.youtube", u.toString()); return true; }
                if (scheme.equals("http") || scheme.equals("https")) { Log.i(TAG, "outside page not opened here: " + u); return true; }
                openLink(null, u.toString());
                return true;
            }

            /** Notes whether one of Our Screen's own live channels (/tv/live/<id>: DR, TV2 Nord) is on, and remembers it for "Previous". */
            @Override
            public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
                super.onPageStarted(v, url, icon);
                if (url != null && url.startsWith(HOME_URL)) errored = false;
                String live = url != null && url.startsWith(HOME_URL + "/live/") ? url.substring(HOME_URL.length()).split("[?#]")[0] : null;
                livePage = live != null;
                if (live != null) Launch.rememberPage(MainActivity.this, live);
            }

            /**
             * The page did not arrive (right after the TV is switched on the Wi-Fi may need a moment). Instead of the grey
             * "Webpage not available" page: a dark screen, and another try every three seconds until it is there.
             */
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, android.webkit.WebResourceError e) {
                if (r == null || !r.isForMainFrame()) return;
                final String u = r.getUrl().toString();
                Log.w(TAG, "page did not arrive (" + (e == null ? "" : e.getDescription()) + "), trying again: " + u);
                retryUrl = u.startsWith(HOME_URL) ? u : HOME_URL;
                recovering = true;
                errored = true;
                v.loadData("<html><body style='background:#0e0f13'></body></html>", "text/html", "utf-8");
                // One try at a time (they used to pile up, one more for every failure).
                ui.removeCallbacks(retry);
                ui.postDelayed(retry, 3000);
            }

            /** The page arrived after one or more dark retry screens: those leave no Back steps behind. */
            @Override
            public void onPageFinished(WebView v, String url) {
                super.onPageFinished(v, url);
                if (recovering && !errored && url != null && url.startsWith(HOME_URL)) { recovering = false; v.clearHistory(); }
            }
        });
        web.addJavascriptInterface(new Bridge(), "OurScreenTV");
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.requestFocus(View.FOCUS_DOWN);
        String first = getIntent() == null ? null : getIntent().getStringExtra("path");
        web.loadUrl(withKey(first != null && first.startsWith("/") ? HOME_URL + first : HOME_URL));
        RemoteService.start(this, null);
    }

    /** The Our Screen page that is alive right now, so the phone remote can type into its Search. */
    static volatile MainActivity me;
    private final android.os.Handler ui = new android.os.Handler(android.os.Looper.getMainLooper());
    /** The first page brings the Fire Stick's token (relay-token.txt) once; the server answers with a cookie that the WebView keeps. */
    private String withKey(String u) {
        String k = "";
        try (java.io.InputStream in = getAssets().open("relay-token.txt")) { byte[] b = new byte[256]; int n = in.read(b); if (n > 0) k = new String(b, 0, n, "UTF-8").trim(); } catch (Exception e) { }
        return k.isEmpty() ? u : u + (u.contains("?") ? "&" : "?") + "k=" + Uri.encode(k);
    }
    private volatile String retryUrl = HOME_URL;
    private volatile boolean recovering, errored;
    private final Runnable retry = new Runnable() {
        public void run() { if (web != null) web.loadUrl(retryUrl); }
    };
    private String typed = "";
    private final Runnable runSearch = new Runnable() {
        public void run() {
            if (web == null) return;
            String q = typed.trim();
            String u = HOME_URL + "/search" + (q.length() == 0 ? "" : "?q=" + Uri.encode(q));
            // Already on Search: swap the page, so Back does not walk through every half-typed word.
            web.evaluateJavascript("(function(u){if(location.pathname.indexOf('/tv/search')===0)location.replace(u);else location.href=u;})(" + org.json.JSONObject.quote(u) + ")", null);
        }
    };

    /**
     * Typing from the phone: the letters show in the Search box at once, the results follow when typing pauses.
     * ONLY when the TV already shows Our Screen's Search page. Typing must never take the TV away from what is on it So on any other page (Home, DR, TV2 Nord ...) the TV is left alone; the phone shows the results.
     */
    boolean type(final String text) {
        ui.post(new Runnable() {
            public void run() {
                if (web == null) return;
                web.evaluateJavascript("(function(v){if(location.pathname.indexOf('/tv/search')!==0)return 'away';var i=document.querySelector('.sbox input');if(i)i.value=v;return 'ok';})(" + org.json.JSONObject.quote(text) + ")",
                    new android.webkit.ValueCallback<String>() {
                        public void onReceiveValue(String r) {
                            if (r == null || !r.contains("ok")) { Log.i(TAG, "typing left the TV alone (not on Search)"); return; }
                            RemoteService.ackTv();
                            typed = text;
                            ui.removeCallbacks(runSearch);
                            ui.postDelayed(runSearch, 450);
                        }
                    });
            }
        });
        return true;
    }

    /** Hold from the phone remote: opens the small menu for the poster that is highlighted, if one is. */
    boolean hold() {
        ui.post(new Runnable() {
            public void run() {
                if (web == null) return;
                web.evaluateJavascript("(function(){var c=window.__cur&&window.__cur();if(c&&c.matches&&c.matches('a.tile[data-t]')&&window.__askHide&&!document.querySelector('.sheet.open'))window.__askHide(c);})()", null);
            }
        });
        return true;
    }

    /** A phone pressed Got it on an emergency alert: the TV leaves the alert screen too. */
    void alertClosed(final boolean home) {
        ui.post(new Runnable() {
            public void run() {
                if (web == null) return;
                web.evaluateJavascript("(function(h){if(location.pathname.indexOf('/tv/alert')!==0)return;var c=document.getElementById('ch');if(c){try{c.pause();}catch(e){}}if(h||history.length<2)location.replace('/tv');else history.back();})(" + home + ")", null);
            }
        });
    }

    @Override
    protected void onDestroy() { if (me == this) me = null; super.onDestroy(); }

    /** Opens a show in the right streaming app. pkg may be null. Returns false if nothing could open it. */
    boolean openLink(String pkg, String uri) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(uri));
            if (pkg != null && pkg.length() > 0) i.setPackage(pkg);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
            return true;
        } catch (Exception e) {
            Log.w(TAG, "openLink failed: " + pkg + " " + uri + " " + e);
            return false;
        }
    }

    class Bridge {
        @JavascriptInterface
        public boolean open(String pkg, String uri) { return openLink(pkg, uri); }

        /** Play: the page hands over what /api/play answered. */
        @JavascriptInterface
        public boolean launch(String json) {
            boolean ok = Launch.open(MainActivity.this, json);
            // Any follow-up presses the server asked for are done by the background remote, which holds the line to the TV.
            if (ok && (json.contains("\"k\"") || json.contains("\"tid\""))) RemoteService.start(MainActivity.this, "AFTER " + json); // follow-up presses and the "not available" watch
            return ok;
        }

        /** Fresh start pressed on the TV page itself. Our Screen is already in front, so it can run right away. Returns the line to show. */
        @JavascriptInterface
        public String fresh() {
            if (!FreshService.ready()) return "Fresh start is switched off on the Fire Stick";
            RemoteService.start(MainActivity.this, "FRESH");
            return "Fresh start is running. It takes about a minute";
        }

        /** Previous pressed on the TV page. */
        @JavascriptInterface
        public boolean previous() { return Launch.previous(MainActivity.this); }

        /** Got it on the emergency alert screen. resume=false for "Watch ABC7 live". True when the show's app is being brought back. */
        @JavascriptInterface
        public boolean alertDone(boolean resume) { RemoteService s = RemoteService.me; return s != null && s.alertDone(resume); }

        @JavascriptInterface
        public String version() { return "0.33"; }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && event.getRepeatCount() > 0) return true;   // a held Back is ONE step, not a run of them
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null) {
            // Back never leaves Our Screen. The page itself closes what is open or goes one page back;
            // on the first screen there is nothing to go back to, so nothing happens.
            String url = web.getUrl();
            if (url != null && url.startsWith(HOME_URL)) {
                web.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))", null);
            } else if (url == null || url.startsWith("data:")) {
                // The dark "trying again" screen: Back must not walk into the failed page and back again (the loop the review found).
                ui.removeCallbacks(retry);
                web.loadUrl(HOME_URL);
            } else if (web.canGoBack()) {
                web.goBack();
            } else {
                web.loadUrl(HOME_URL);
            }
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    public void onBackPressed() {
        // Handled in onKeyDown. Never close the app on Back.
    }

    @Override
    protected void onResume() {
        super.onResume();
        front = true;
        //: back from a film, the TV still showed the old Keep watching row. The page is told every time
        // Our Screen returns to the front; it redraws itself if it is older than half a minute or Play was pressed from it.
        // Not when Home was just pressed on the phone remote: then the first page is already being loaded fresh.
        if (web != null && !goingHome) web.evaluateJavascript("window.__osBack&&window.__osBack()", null);
        // Back on a live channel (DR, TV2 Nord): it plays on.
        if (web != null && livePage) web.evaluateJavascript("[].forEach.call(document.querySelectorAll('video'),function(v){try{v.play();}catch(e){}})", null);
        goingHome = false;
    }

    private boolean goingHome;

    @Override
    protected void onPause() {
        front = false;
        // DR / TV2 Nord play inside Our Screen: when another app comes in front, their sound must stop, not run underneath.
        if (web != null) web.evaluateJavascript("[].forEach.call(document.querySelectorAll('video'),function(v){try{v.pause();}catch(e){}})", null);
        super.onPause();
    }

    /** True while Our Screen itself is what the TV shows. "Previous" needs to know. */
    static volatile boolean front;

    /** True while one of Our Screen's own live channels is showing (DR, TV2 Nord). "Previous" then flips like in another app. */
    static volatile boolean livePage;

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null && intent.getBooleanExtra("home", false) && web != null) { goingHome = true; web.loadUrl(HOME_URL); }
        // One of Our Screen's own pages, asked for from the phone (a live channel that plays inside Our Screen).
        String path = intent == null ? null : intent.getStringExtra("path");
        if (path != null && path.startsWith("/") && web != null) { goingHome = true; web.loadUrl(HOME_URL + path); }
    }
}
