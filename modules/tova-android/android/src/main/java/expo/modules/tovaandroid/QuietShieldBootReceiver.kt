package expo.modules.tovaandroid

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class QuietShieldBootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Intent.ACTION_BOOT_COMPLETED ||
      !context.tovaPreferences().getBoolean("shieldEnabled", false) ||
      !context.canStartShield()) return

    try {
      context.startShieldService()
    } catch (error: IllegalStateException) {
      Log.e("QuietShield", "Could not restart Quiet Shield after boot", error)
    } catch (error: SecurityException) {
      Log.e("QuietShield", "Could not restart Quiet Shield after boot", error)
    }
  }
}
