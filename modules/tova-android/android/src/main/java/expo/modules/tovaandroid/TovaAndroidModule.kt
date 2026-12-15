package expo.modules.tovaandroid

import android.content.Context
import android.content.Intent
import android.net.Uri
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

    AsyncFunction("setShieldCompletedMoments") { day: String, moments: List<String> ->
      context.tovaPreferences().edit()
        .putStringSet("completedMoments", moments.map { "$day:$it" }.toSet())
        .remove("completedDay")
        .apply()
    }

    AsyncFunction("getShieldState") {
      resumeShieldIfEnabled()
      mapOf(
        "usageAccess" to context.hasUsageAccess(),
        "overlayAccess" to Settings.canDrawOverlays(context),
        "running" to (QuietShieldService.running || shieldEnabled()),
        "selectedApps" to context.selectedShieldPackages().toList(),
        "stillnessChoices" to context.tovaPreferences().getInt("stillnessChoices", 0),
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
      if (selected.isEmpty()) {
        context.tovaPreferences().edit().putBoolean("shieldEnabled", false).apply()
        context.stopService(Intent(context, QuietShieldService::class.java))
      }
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
      if (!context.canStartShield()) {
        return@AsyncFunction false
      }
      context.startShieldService()
      context.tovaPreferences().edit().putBoolean("shieldEnabled", true).apply()
      true
    }

    AsyncFunction("resumeShield") {
      resumeShieldIfEnabled()
    }

    AsyncFunction("stopShield") {
      context.tovaPreferences().edit().putBoolean("shieldEnabled", false).apply()
      context.stopService(Intent(context, QuietShieldService::class.java))
    }
  }

  private fun shieldEnabled(): Boolean =
    context.tovaPreferences().getBoolean("shieldEnabled", false)

  private fun resumeShieldIfEnabled() {
    if (shieldEnabled() && !QuietShieldService.running && context.canStartShield()) {
      context.startShieldService()
    }
  }

  private fun canLaunch(packageName: String): Boolean =
    context.packageManager.getLaunchIntentForPackage(packageName) != null
}
