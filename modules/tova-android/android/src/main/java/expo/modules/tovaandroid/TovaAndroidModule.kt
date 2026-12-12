package expo.modules.tovaandroid

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TovaAndroidModule : Module() {
  private val context: Context
    get() = checkNotNull(appContext.reactContext)

  override fun definition() = ModuleDefinition {
    Name("TovaAndroid")

    AsyncFunction("syncWidget") { rotationStart: Double, verses: String, language: String ->
      context.tovaPreferences().edit()
        .putLong("verseRotationStart", rotationStart.toLong())
        .putString("verses", verses)
        .putString("language", language)
        .apply()
      DailyVerseWidget.refresh(context)
    }

    AsyncFunction("setShieldCompletedDay") { day: String ->
      context.tovaPreferences().edit().putString("completedDay", day).apply()
    }

    AsyncFunction("getShieldState") {
      mapOf(
        "usageAccess" to context.hasUsageAccess(),
        "overlayAccess" to Settings.canDrawOverlays(context),
        "running" to QuietShieldService.running,
        "selectedApps" to context.selectedShieldPackages().toList(),
      )
    }

    AsyncFunction("getShieldApps") {
      quietShieldApps.map { (label, packages) ->
        mapOf("label" to label, "packages" to packages, "installed" to packages.any(::canLaunch))
      }
    }

    AsyncFunction("setShieldApps") { packages: List<String> ->
      val selected = packages.intersect(quietShieldPackages)
      context.tovaPreferences().edit().putStringSet("shieldApps", selected).apply()
      if (selected.isEmpty()) context.stopService(Intent(context, QuietShieldService::class.java))
      selected.toList()
    }

    AsyncFunction("openUsageAccess") {
      context.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("openOverlayAccess") {
      val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName))
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("startShield") {
      val selected = context.selectedShieldPackages()
      if (selected.none(::canLaunch) || !context.hasUsageAccess() || !Settings.canDrawOverlays(context)) {
        return@AsyncFunction false
      }
      val intent = Intent(context, QuietShieldService::class.java)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }
      true
    }

    AsyncFunction("stopShield") {
      context.stopService(Intent(context, QuietShieldService::class.java))
    }
  }

  private fun canLaunch(packageName: String): Boolean =
    context.packageManager.getLaunchIntentForPackage(packageName) != null
}
