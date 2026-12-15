package expo.modules.tovaandroid

import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.telecom.TelecomManager
import java.util.TimeZone
import org.json.JSONArray
import org.json.JSONObject

internal fun Context.parentsApps(): Map<String, String> {
  val manager = packageManager
  val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
  val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
  val dial = Intent(Intent.ACTION_DIAL, Uri.parse("tel:"))
  val essential = manager.queryIntentActivities(home, 0).map { it.activityInfo.packageName }.toSet() +
    manager.queryIntentActivities(dial, 0).map { it.activityInfo.packageName } +
    listOfNotNull(packageName, getSystemService(TelecomManager::class.java)?.defaultDialerPackage)
  return manager.queryIntentActivities(launcher, 0).asSequence()
    .filter {
      val info = it.activityInfo.applicationInfo
      info.packageName !in essential && (info.flags and ApplicationInfo.FLAG_SYSTEM == 0 || info.packageName in quietShieldPackages)
    }
    .associate { it.activityInfo.packageName to it.loadLabel(manager).toString() }
    .toList().sortedBy { it.second.lowercase() }.toMap()
}

internal fun Context.parentsUsageReport(): String {
  val zone = TimeZone.getDefault()
  val now = System.currentTimeMillis()
  val days = (0..6).map { parentsDate(now, zone, -it).timeInMillis }
  val keys = days.map { parentsDay(it, zone) }
  val manager = getSystemService(UsageStatsManager::class.java)
  val permission = hasUsageAccess()
  val buckets = if (permission) {
    try {
      manager?.queryUsageStats(UsageStatsManager.INTERVAL_DAILY,
        days.last(), now)
    } catch (_: SecurityException) {
      null
    }.orEmpty().filter { it.firstTimeStamp > 0 }.groupBy {
      parentsDay(it.firstTimeStamp, zone)
    }
  } else emptyMap()
  val labels = parentsApps()
  val apps = ParentsRules.configuredExternalPackages(this).map { id ->
    val label = labels[id] ?: try {
      packageManager.getApplicationLabel(packageManager.getApplicationInfo(id, 0)).toString()
    } catch (_: PackageManager.NameNotFoundException) {
      id
    }
    val totals = keys.map { day ->
      buckets[day]?.filter { it.packageName == id }?.sumOf { it.totalTimeInForeground } ?: JSONObject.NULL
    }
    JSONObject().put("id", id).put("label", label).put("totals", JSONArray(totals))
  }
  val status = when {
    !permission -> "permission"
    keys.none(buckets::containsKey) -> "unavailable"
    else -> "ok"
  }
  return JSONObject().put("status", status).put("days", JSONArray(keys))
    .put("apps", JSONArray(apps)).toString()
}
