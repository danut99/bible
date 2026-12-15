package expo.modules.tovaandroid

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.res.Configuration
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

internal fun Context.tovaPreferences(): SharedPreferences =
  getSharedPreferences("tova-android", Context.MODE_PRIVATE)

internal val quietShieldApps = listOf(
  "Facebook" to listOf("com.facebook.katana"),
  "Instagram" to listOf("com.instagram.android"),
  "TikTok" to listOf("com.zhiliaoapp.musically", "com.ss.android.ugc.trill"),
  "YouTube" to listOf("com.google.android.youtube"),
)

internal val quietShieldPackages = quietShieldApps.flatMap { it.second }.toSet()

internal fun Context.selectedShieldPackages(): Set<String> =
  tovaPreferences().getStringSet("shieldApps", emptySet()).orEmpty().intersect(quietShieldPackages)

internal fun Context.tovaLanguage(): Context {
  val language = tovaPreferences().getString("language", "en") ?: "en"
  val localized = Configuration(resources.configuration).apply { setLocale(Locale.forLanguageTag(language)) }
  return createConfigurationContext(localized)
}

internal fun Context.tovaIntent(route: String): Intent? =
  packageManager.getLaunchIntentForPackage(packageName)?.apply {
    action = Intent.ACTION_VIEW
    data = Uri.parse("tova://$route")
    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
  }

internal fun Context.hasUsageAccess(): Boolean {
  val manager = getSystemService(AppOpsManager::class.java) ?: return false
  return manager.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName) ==
    AppOpsManager.MODE_ALLOWED
}

internal fun Context.activeQuietShieldPackages(): Set<String> =
  if (tovaPreferences().getBoolean("shieldEnabled", false)) selectedShieldPackages() else emptySet()

internal fun Context.monitoredPackages(): Set<String> = activeQuietShieldPackages() + ParentsRules.externalPackages(this)

internal fun Context.canStartShield(packages: Set<String> = monitoredPackages()): Boolean =
  packages.any { packageManager.getLaunchIntentForPackage(it) != null } &&
    hasUsageAccess() && Settings.canDrawOverlays(this)

internal fun Context.startShieldService() {
  val intent = Intent(this, QuietShieldService::class.java)
  if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
    startForegroundService(intent)
  } else {
    startService(intent)
  }
}

// Keep in sync with getTovaDay in daily.ts: a Tova day starts at 05:00.
internal fun tovaDayKey(): String {
  val day = Calendar.getInstance()
  if (day.get(Calendar.HOUR_OF_DAY) < 5) day.add(Calendar.DAY_OF_MONTH, -1)
  return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(day.time)
}

// Keep in sync with getCurrentPeriod in daily.ts.
internal fun currentMoment() = when (Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) {
  in 5..11 -> "morning"
  in 12..17 -> "midday"
  else -> "evening"
}

internal fun Context.currentMomentCompleted(): Boolean =
  tovaPreferences().getStringSet("completedMoments", emptySet()).orEmpty()
    .contains("${tovaDayKey()}:${currentMoment()}")

internal fun currentScenery() = when (Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) {
  in 5..11 -> R.drawable.tova_home_morning
  in 12..17 -> R.drawable.tova_home_day
  else -> R.drawable.tova_home_night
}
