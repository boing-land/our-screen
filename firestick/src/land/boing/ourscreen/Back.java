package land.boing.ourscreen;

import android.content.Context;

/**
 * Whose Back press is it?
 *
 * THE RULE: Back from an app always goes ONE step back, no matter what.
 * Example: Up during a film on Paramount+ shows how much is left, and Back should hide that bar again, not throw the
 * viewer out to Our Screen. So inside another app, Back is that app's own Back, always. Our Screen never takes it.
 *
 * Do not bring the old rule back, and do not make Back "clever" (by what is playing, by double presses...).
 * Only if you ask for it for one app: the server's list (/api/typemap) can say "back": "home" for that app,
 * and Back then goes to Our Screen there. No new app needed for that.
 */
class Back {
    /** True: leave this Back press to the app that is showing (the rule). False: it goes to Our Screen. */
    static boolean staysInApp(Context c, String pkg) {
        return !Typing.backMode(c, pkg).equals("home");
    }
}
