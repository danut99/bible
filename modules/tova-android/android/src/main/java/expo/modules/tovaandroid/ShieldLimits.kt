package expo.modules.tovaandroid

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

// Daily time limits for the Quiet Shield apps, counted per Tova day (05:00 to 05:00).
// When an app's time is used up, each new Bible in Brief episode answered in Tova adds extra minutes.
internal object ShieldLimits {
  private const val LIMITS = "shieldLimits"
  private const val USAGE = "shieldUsage"
  private const val REWARD_MINUTES = "shieldRewardMinutes"
  private const val REWARD_MAX = "shieldRewardMax"
  private const val DEFAULT_REWARD_MINUTES = 15
  private const val DEFAULT_REWARD_MAX = 2

  fun labelOf(packageName: String?): String? = quietShieldApps.firstOrNull { packageName in it.second }?.first

  fun packagesOf(label: String): Set<String> = quietShieldApps.firstOrNull { it.first == label }?.second?.toSet().orEmpty()

  fun limits(context: Context): Map<String, Int> {
    val raw = context.tovaPreferences().getString(LIMITS, null) ?: return emptyMap()
    val json = runCatching { JSONObject(raw) }.getOrNull() ?: return emptyMap()
    return json.keys().asSequence()
      .filter { label -> quietShieldApps.any { it.first == label } }
      .associateWith { json.optInt(it) }
      .filterValues { it in 5..1440 }
  }

  fun rewardMinutes(context: Context) =
    context.tovaPreferences().getInt(REWARD_MINUTES, DEFAULT_REWARD_MINUTES).coerceIn(5, 60)

  fun rewardMax(context: Context) = context.tovaPreferences().getInt(REWARD_MAX, DEFAULT_REWARD_MAX).coerceIn(1, 3)

  @Synchronized
  fun configure(context: Context, raw: String) {
    require(raw.length <= 2_000)
    val json = JSONObject(raw)
    val limits = json.getJSONObject("limits")
    val clean = JSONObject()
    limits.keys().forEach { label ->
      require(quietShieldApps.any { it.first == label })
      val minutes = limits.getInt(label)
      require(minutes in 5..1440)
      clean.put(label, minutes)
    }
    val reward = json.getInt("rewardMinutes")
    val max = json.getInt("rewardMax")
    require(reward in 5..60 && max in 1..3)
    context.tovaPreferences().edit()
      .putString(LIMITS, clean.toString())
      .putInt(REWARD_MINUTES, reward)
      .putInt(REWARD_MAX, max)
      .apply()
  }

  private fun usage(context: Context): JSONObject {
    val today = tovaDayKey()
    val stored = runCatching { JSONObject(context.tovaPreferences().getString(USAGE, null) ?: "{}") }.getOrNull()
    return if (stored?.optString("day") == today) stored else JSONObject().put("day", today)
  }

  private fun save(context: Context, usage: JSONObject) {
    context.tovaPreferences().edit().putString(USAGE, usage.toString()).apply()
  }

  private fun JSONObject.millis(key: String, label: String) = optJSONObject(key)?.optLong(label) ?: 0L

  private fun JSONObject.add(key: String, label: String, value: Long) {
    val map = optJSONObject(key) ?: JSONObject().also { put(key, it) }
    map.put(label, (map.optLong(label) + value).coerceAtMost(1440 * 60_000L))
  }

  private fun remaining(limit: Int, usage: JSONObject, label: String) =
    (limit * 60_000L + usage.millis("bonus", label) - usage.millis("used", label)).coerceAtLeast(0)

  fun remaining(context: Context, label: String): Long? {
    val limit = limits(context)[label] ?: return null
    return remaining(limit, usage(context), label)
  }

  @Synchronized
  fun charge(context: Context, label: String, elapsed: Long) {
    val limit = limits(context)[label] ?: return
    if (elapsed <= 0) return
    val usage = usage(context)
    usage.add("used", label, elapsed.coerceAtMost(remaining(limit, usage, label)))
    save(context, usage)
  }

  private fun episodes(usage: JSONObject) = usage.optJSONArray("episodes")?.strings().orEmpty()

  fun canEarn(context: Context): Boolean = episodes(usage(context)).size < rewardMax(context)

  @Synchronized
  fun completeEpisode(context: Context, episodeId: String): Boolean {
    if (!episodeId.matches(Regex("[a-z0-9-]{1,48}"))) return false
    val usage = usage(context)
    val episodes = episodes(usage)
    if (episodeId in episodes || episodes.size >= rewardMax(context)) return false
    // Only apps whose time is already used up earn minutes, so time can't be banked in advance.
    val exhausted = limits(context).filter { (label, limit) -> remaining(limit, usage, label) == 0L }.keys
    if (exhausted.isEmpty()) return false
    exhausted.forEach { usage.add("bonus", it, rewardMinutes(context) * 60_000L) }
    usage.put("episodes", JSONArray(episodes + episodeId))
    save(context, usage)
    return true
  }

  fun state(context: Context): Map<String, Any> {
    val limits = limits(context)
    val usage = usage(context)
    return mapOf(
      "limits" to limits,
      "remaining" to limits.mapValues { (label, limit) -> remaining(limit, usage, label).toDouble() },
      "rewardMinutes" to rewardMinutes(context),
      "rewardMax" to rewardMax(context),
      "episodesToday" to episodes(usage).size,
    )
  }
}
