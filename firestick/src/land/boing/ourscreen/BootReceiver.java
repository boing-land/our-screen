package land.boing.ourscreen;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

/** When the Fire Stick starts, get the remote ready again without anyone opening the app. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Log.i("OurScreenRemote", "stick started: " + (intent == null ? "" : intent.getAction()));
        RemoteService.start(context, "BOOT");
    }
}
