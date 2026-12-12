package expo.modules.tovaandroid

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.text.Collator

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
        "selectedApps" to context.tovaPreferences().getStringSet("shieldApps", emptySet()).orEmpty().toList(),
      )
    }

    AsyncFunction("getShieldApps") {
      launchableApps().map { (packageName, label) -> mapOf("packageName" to packageName, "label" to label) }
    }

    AsyncFunction("setShieldApps") { packages: List<String> ->
      val eligible = launchableApps().map { it.first }.toSet()
      val selected = packages.filter { it in eligible }.toSet()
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
      val selected = context.tovaPreferences().getStringSet("shieldApps", emptySet()).orEmpty()
      if (selected.isEmpty() || !context.hasUsageAccess() || !Settings.canDrawOverlays(context)) {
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

  private fun launchableApps(): List<Pair<String, String>> {
    val manager = context.packageManager
    val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
    val homePackages = manager.queryIntentActivities(home, 0).map { it.activityInfo.packageName }.toSet()
    val collator = Collator.getInstance()
    return manager.queryIntentActivities(launcher, 0)
      .asSequence()
      .filter { activity ->
        val info = activity.activityInfo
        info.packageName != context.packageName &&
          info.packageName !in homePackages &&
          info.applicationInfo.flags and ApplicationInfo.FLAG_SYSTEM == 0
      }
      .distinctBy { it.activityInfo.packageName }
      .map { it.activityInfo.packageName to it.loadLabel(manager).toString() }
      .sortedWith { left, right -> collator.compare(left.second, right.second) }
      .toList()
  }
}