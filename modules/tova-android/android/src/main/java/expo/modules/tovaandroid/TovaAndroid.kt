package expo.modules.tovaandroid

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.res.Configuration
import android.net.Uri
import android.os.Process
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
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

internal fun todayKey() = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

internal fun currentScenery() = when (Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) {
  in 5..11 -> R.drawable.tova_home_morning
  in 12..17 -> R.drawable.tova_home_day
  else -> R.drawable.tova_home_night
}
