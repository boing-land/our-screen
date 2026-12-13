package land.boing.ourscreen;

import android.app.ActivityManager;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Environment;
import android.os.StatFs;
import android.os.storage.StorageManager;
import android.util.Log;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Fresh start: closes the streaming apps that sit in the background and asks the Fire Stick to throw away
 * stored leftovers (caches), so everything starts clean and there is more free space.
 *
 * What an ordinary app is allowed to do, and what this does:
 *  - Close other apps that are in the background: yes (killBackgroundProcesses). The caller brings Our Screen
 *    to the front first, so the app that was showing counts as "in the background" too.
 *  - Empty other apps' caches directly: no, Android forbids it. Instead we ask the system for as much room as
 *    it says it can make (allocateBytes); the system then deletes cached files of other apps to make that room.
 *    We do not write anything, the request alone makes it clean up.
 */
class FreshStart {
    static final String TAG = "OurScreenFresh";
    /** Amazon's own apps that should be closed too (everything else from Amazon is left alone). */
    static final List<String> ALSO = Arrays.asList("com.amazon.firebat", "com.amazon.avod");
    /** Apps Fresh start leaves running: Hulu refuses a title link when it has to start from scratch. */
    static final List<String> KEEP = Arrays.asList("com.hulu.plus");

    static String run(Context c) {
        long diskBefore = freeDisk();
        int asked = 0;
        try {
            ActivityManager am = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
            PackageManager pm = c.getPackageManager();
            for (ApplicationInfo a : pm.getInstalledApplications(0)) {
                boolean ours = a.packageName.equals(c.getPackageName());
                boolean system = (a.flags & (ApplicationInfo.FLAG_SYSTEM | ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0;
                if (ours || (system && !ALSO.contains(a.packageName)) || KEEP.contains(a.packageName)) continue;
                try { am.killBackgroundProcesses(a.packageName); asked++; } catch (Exception e) { Log.w(TAG, "could not close " + a.packageName + ": " + e); }
            }
        } catch (Exception e) {
            Log.w(TAG, "closing apps failed: " + e);
        }
        String trim = trimCaches(c);
        try { Thread.sleep(1500); } catch (InterruptedException e) { }
        long diskAfter = freeDisk();
        long freedMb = Math.max(0, (diskAfter - diskBefore) / (1024 * 1024));
        Log.i(TAG, "closed up to " + asked + " apps, " + trim + ", free before=" + diskBefore + " after=" + diskAfter);
        String space = Math.round(diskAfter / (1024.0 * 1024 * 1024) * 10) / 10.0 + " GB free";
        return freedMb >= 1 ? "Fresh start done. Apps closed, " + freedMb + " MB cleaned up. " + space
                            : "Fresh start done. Apps closed. " + space;
    }

    private static String trimCaches(Context c) {
        try {
            StorageManager sm = (StorageManager) c.getSystemService(Context.STORAGE_SERVICE);
            UUID volume = sm.getUuidForPath(c.getFilesDir());
            long can = sm.getAllocatableBytes(volume);
            long free = freeDisk();
            if (can > free + 1024 * 1024) {
                sm.allocateBytes(volume, can);
                return "asked the system for " + can + " (free was " + free + ")";
            }
            return "nothing the system offers to clean (allocatable=" + can + " free=" + free + ")";
        } catch (Exception e) {
            return "cache clean-up failed: " + e;
        }
    }

    private static long freeDisk() {
        try { return new StatFs(Environment.getDataDirectory().getPath()).getAvailableBytes(); } catch (Exception e) { return 0; }
    }
}
