package expo.modules.tovaandroid

import android.content.Context
import android.os.SystemClock
import android.provider.Settings
import android.util.AtomicFile
import java.io.File
import java.io.FileNotFoundException
import java.util.TimeZone
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs

internal fun JSONArray.strings() = (0 until length()).map { getString(it) }

internal object ParentsRules {
  private var stored: JSONObject? = null
  private var foregroundWall = 0L
  private var foregroundElapsed = 0L

  private fun file(context: Context) = AtomicFile(File(context.noBackupFilesDir, "parents-rules.json"))

  private fun read(context: Context): JSONObject = stored ?: try {
    JSONObject(String(file(context).readFully(), Charsets.UTF_8)).also { stored = it }
  } catch (_: FileNotFoundException) {
    JSONObject().also { stored = it }
  }

  private fun write(context: Context, record: JSONObject) {
    val target = file(context)
    val stream = target.startWrite()
    try {
      stream.write(record.toString().toByteArray(Charsets.UTF_8))
      target.finishWrite(stream)
      stored = record
    } catch (error: Exception) {
      target.failWrite(stream)
      throw error
    }
  }

  private fun copy(record: JSONObject) = JSONObject(record.toString())
  private fun emptyConfig() = JSONObject()
    .put("allowed", JSONObject.NULL).put("family", JSONObject.NULL).put("lesson", JSONObject.NULL)
    .put("lessonPlan", JSONObject.NULL).put("external", JSONObject.NULL)
    .put("tova", JSONObject().put("schedule", JSONObject.NULL).put("minutes", JSONObject.NULL))
  private fun config(record: JSONObject) = record.optJSONObject("config") ?: emptyConfig()
  private fun allows(config: JSONObject, id: String) = config.optJSONArray("allowed")?.strings()?.contains(id) ?: true
  private fun enabled(context: Context, record: JSONObject): Boolean =
    if (record.has("modeEnabled")) record.getBoolean("modeEnabled")
    else record.has("config") && ParentsPin.isConfigured(context)

  @Synchronized
  fun clear(context: Context) = write(context, JSONObject())

  @Synchronized
  fun setMode(context: Context, active: Boolean) {
    chargeTova(context)
    val next = copy(read(context))
    next.put("modeEnabled", active)
    next.put("externalRevision", next.optLong("externalRevision") + 1)
    write(context, next)
  }

  @Synchronized
  fun configuredExternalPackages(context: Context): Set<String> =
    config(read(context)).optJSONObject("external")?.getJSONArray("packages")?.strings()?.toSet().orEmpty()

  @Synchronized
  fun externalPackages(context: Context): Set<String> =
    if (enabled(context, read(context))) configuredExternalPackages(context) else emptySet()

  private fun progress(record: JSONObject, key: String, window: ParentsWindow): JSONObject {
    val previous = record.optJSONObject(key)
    if (previous != null && previous.getString("day") >= window.day) return previous
    return JSONObject().put("day", window.day)
  }

  private fun externalWindow(rule: JSONObject, time: Long) = parentsWindow(rule.getJSONObject("schedule"), time)

  data class External(val status: String, val remaining: Long = 0, val reset: Long = 0, val task: String = "",
    val title: String = "", val day: String = "", val closes: Long = 0, val revision: Long = 0, val done: Boolean = false)

  private fun external(context: Context, record: JSONObject, time: Long, checkPermissions: Boolean): External {
    if (!enabled(context, record)) return External("off")
    val rule = config(record).optJSONObject("external") ?: return External("off")
    val window = externalWindow(rule, time)
    val day = progress(record, "external", window)
    val task = rule.getJSONObject("task")
    val remaining = (rule.getInt("minutes") * 60_000L + day.optLong("bonus") - day.optLong("used")).coerceAtLeast(0)
    val status = when {
      checkPermissions && (!context.hasUsageAccess() || !Settings.canDrawOverlays(context)) -> "permissions"
      day.optBoolean("suspended") -> "suspended"
      !window.open -> "outside"
      !day.optBoolean("done") -> "task"
      remaining == 0L -> "exhausted"
      else -> "allowed"
    }
    return External(status, remaining, window.reset, task.getString("kind"), task.optString("title"),
      window.day, window.closes, record.optLong("externalRevision"), day.optBoolean("done"))
  }

  @Synchronized
  fun external(context: Context, time: Long) = external(context, read(context), time, checkPermissions = false)

  @Synchronized
  fun quietMomentAvailable(context: Context, time: Long): Boolean {
    val record = read(context)
    if (!enabled(context, record)) return true
    val config = config(record)
    if (!allows(config, "moment:" + currentMoment())) return false
    val tova = config.getJSONObject("tova")
    val window = parentsWindow(tova.optJSONObject("schedule"), time)
    val used = progress(record, "tova", window).optLong("used")
    if (window.open && (tova.isNull("minutes") || used < tova.getInt("minutes") * 60_000L)) return true
    val rule = config.optJSONObject("external") ?: return false
    val task = rule.getJSONObject("task")
    return !progress(record, "external", externalWindow(rule, time)).optBoolean("done") &&
      (task.getString("kind") == "moment" || task.optString("activityId") == "moment:" + currentMoment())
  }

  @Synchronized
  fun chargeExternal(context: Context, running: External, elapsed: Long, time: Long) {
    val record = read(context)
    if (!enabled(context, record)) return
    val rule = config(record).optJSONObject("external") ?: return
    if (elapsed <= 0 || running.revision != record.optLong("externalRevision")) return
    val window = externalWindow(rule, time)
    if (window.day != running.day) return
    val next = copy(record)
    val day = progress(next, "external", window)
    day.put("used", day.optLong("used") + elapsed.coerceAtMost(running.remaining))
    write(context, next.put("external", day))
  }

  @Synchronized
  fun setForeground(context: Context, active: Boolean) {
    if (foregroundElapsed != 0L) chargeTova(context)
    foregroundWall = if (active) System.currentTimeMillis() else 0L
    foregroundElapsed = if (active) SystemClock.elapsedRealtime() else 0L
  }

  private fun chargeTova(context: Context) {
    if (foregroundElapsed == 0L) return
    val time = System.currentTimeMillis()
    val elapsed = SystemClock.elapsedRealtime()
    val duration = elapsed - foregroundElapsed
    val began = foregroundWall
    foregroundElapsed = elapsed
    foregroundWall = time
    if (duration <= 0 || abs(time - began - duration) > 2_000L) return
    val record = read(context)
    if (!enabled(context, record)) return
    val tova = config(record).getJSONObject("tova")
    if (tova.isNull("minutes")) return
    val schedule = tova.optJSONObject("schedule")
    val next = copy(record)
    val limit = tova.getInt("minutes") * 60_000L
    val first = parentsWindow(schedule, began)
    val last = parentsWindow(schedule, time)
    var changed = false
    for (window in listOf(first, last).distinctBy { it.day }) {
      val charge = (minOf(time, window.closes) - maxOf(began, window.opens)).coerceIn(0, duration)
      val day = progress(next, "tova", window)
      val used = day.optLong("used")
      if (window.scheduled && charge > 0 && used < limit) {
        day.put("used", minOf(used + charge, limit))
        next.put("tova", day)
        changed = true
      }
    }
    if (changed) write(context, next)
  }

  @Synchronized
  fun childState(context: Context): String {
    chargeTova(context)
    val record = read(context)
    val active = enabled(context, record)
    val config = config(record)
    val time = System.currentTimeMillis()
    val external = external(context, record, time, checkPermissions = true)
    val tova = config.getJSONObject("tova")
    val window = parentsWindow(tova.optJSONObject("schedule"), time)
    val day = progress(record, "tova", window)
    val remaining = if (!active || tova.isNull("minutes")) null else
      (tova.getInt("minutes") * 60_000L - day.optLong("used")).coerceAtLeast(0)
    val tovaStatus = when {
      !active -> "allowed"
      !window.open -> "outside"
      remaining == 0L -> "exhausted"
      else -> "allowed"
    }
    return JSONObject().put("config", config).put("protected", active)
      .put("externalStatus", external.status).put("externalTaskDone", external.done).put("externalRemaining", external.remaining)
      .put("nextReset", external.reset).put("tovaStatus", tovaStatus)
      .put("tovaRemaining", remaining ?: JSONObject.NULL).toString()
  }

  @Synchronized
  fun update(context: Context, raw: String) {
    require(raw.length <= 32_000)
    val changes = JSONObject(raw)
    val nextConfig = copy(config(read(context)))
    changes.keys().forEach { key ->
      require(key in setOf("allowed", "bibleReading", "family", "lesson", "lessonPlan", "tova", "external"))
      if (key == "bibleReading") require(changes.get(key) is Boolean)
      nextConfig.put(key, changes.get(key))
    }
    val tova = nextConfig.getJSONObject("tova")
    tova.optJSONObject("schedule")?.let(::validateSchedule)
    require(tova.isNull("minutes") || tova.getInt("minutes") in 1..1440)
    val rule = nextConfig.optJSONObject("external")
    val task = rule?.getJSONObject("task")
    if (rule != null) {
      validateSchedule(rule.getJSONObject("schedule"))
      require(rule.getInt("minutes") in 1..1440)
      val packages = rule.getJSONArray("packages").strings()
      val previousPackages = configuredExternalPackages(context)
      val selectable = context.parentsApps().keys
      require(packages.isNotEmpty() && packages.all { it in selectable || it in previousPackages })
      if (packages.toSet() != previousPackages || previousPackages.isEmpty()) {
        require(context.hasUsageAccess() && Settings.canDrawOverlays(context))
      }
      require(task?.getString("kind") in setOf("moment", "activity", "family", "manual"))
      if (task?.getString("kind") == "manual") require(task.getString("title").trim().length in 1..120)
      if (task?.getString("kind") == "activity") require(allows(nextConfig, task.getString("activityId")))
      if (task?.getString("kind") == "moment") require(listOf("morning", "midday", "evening").any { allows(nextConfig, "moment:$it") })
    }
    val family = nextConfig.optJSONObject("family")
    if (family != null) {
      require(allows(nextConfig, "feed:" + family.getString("storyId")))
      require(family.getString("question").trim().length in 1..500)
    }
    if (task?.getString("kind") == "family") require(family != null)
    val today = parentsDay(System.currentTimeMillis(), TimeZone.getDefault())
    val lessonPlan = nextConfig.optJSONArray("lessonPlan")
    if (lessonPlan != null) {
      require(lessonPlan.length() == 7)
      (0 until lessonPlan.length()).forEach { index ->
        if (!lessonPlan.isNull(index)) {
          val storyId = lessonPlan.getString(index)
          require(storyId.matches(Regex("[a-z0-9_]{1,24}")) && allows(nextConfig, "feed:$storyId"))
        }
      }
    }
    val lesson = nextConfig.optJSONObject("lesson")
    if (lesson != null && lesson.optString("day") == today) require(allows(nextConfig, "feed:" + lesson.getString("storyId")))
    if (changes.has("lesson") && lesson != null) {
      require(lesson.getString("day") == today && lesson.isNull("answer"))
      require(lesson.getString("storyId").matches(Regex("[a-z0-9_]{1,24}")))
    }

    chargeTova(context)
    val next = copy(read(context))
    val old = config(next)
    val oldRule = old.optJSONObject("external")
    val oldFamily = old.optJSONObject("family")
    val taskChanged = oldRule?.optJSONObject("task")?.toString() != task?.toString()
    val familyChanged = oldFamily?.optString("storyId") != family?.optString("storyId") ||
      oldFamily?.optString("question") != family?.optString("question")
    if (taskChanged || (familyChanged && task?.optString("kind") == "family")) {
      next.optJSONObject("external")?.remove("done")
    }
    if (oldRule?.toString() != rule?.toString() || (familyChanged && task?.optString("kind") == "family")) {
      next.put("externalRevision", next.optLong("externalRevision") + 1)
    }
    if (task?.optString("kind") == "family" && family?.optBoolean("completed") == true &&
      oldFamily?.optBoolean("completed") != true && !familyChanged) {
      val window = externalWindow(rule, System.currentTimeMillis())
      val day = progress(next, "external", window).put("done", true)
      next.put("external", day)
    }
    write(context, next.put("config", nextConfig))
  }

  @Synchronized
  fun finishLesson(context: Context, day: String, storyId: String, rawAnswer: String) {
    val answer = rawAnswer.trim()
    require(answer.length in 1..500)
    val record = read(context)
    require(enabled(context, record) && day == parentsDay(System.currentTimeMillis(), TimeZone.getDefault()))
    val next = copy(record)
    val config = config(next)
    require(storyId.matches(Regex("[a-z0-9_]{1,24}")) && allows(config, "feed:$storyId"))
    val lessonPlan = config.optJSONArray("lessonPlan")
    if (lessonPlan != null) {
      val weekday = java.util.Calendar.getInstance().get(java.util.Calendar.DAY_OF_WEEK) - 1
      require(lessonPlan.isNull(weekday) || lessonPlan.getString(weekday) == storyId)
    }
    val lesson = config.optJSONObject("lesson")
    val current = if (lesson != null && lesson.optString("day") == day && lesson.optString("storyId") == storyId) lesson
      else JSONObject().put("day", day).put("storyId", storyId).put("answer", JSONObject.NULL).also {
        config.put("lesson", it)
      }
    if (current.isNull("answer")) current.put("answer", answer)
    val rule = config.optJSONObject("external")
    val task = rule?.getJSONObject("task")
    if (task?.optString("kind") == "activity" && task.optString("activityId") == "feed:$storyId") {
      val window = externalWindow(rule, System.currentTimeMillis())
      next.put("external", progress(next, "external", window).put("done", true))
    }
    write(context, next)
  }

  @Synchronized
  fun completeActivity(context: Context, activity: String) {
    val record = read(context)
    if (!enabled(context, record)) return
    val config = config(record)
    val rule = config.optJSONObject("external") ?: return
    val task = rule.getJSONObject("task")
    val valid = when (task.getString("kind")) {
      "moment" -> activity in setOf("moment:morning", "moment:midday", "moment:evening")
      "activity" -> activity == task.optString("activityId")
      else -> false
    }
    if (valid && allows(config, activity)) changeProgress(context, "complete")
  }

  @Synchronized
  fun changeProgress(context: Context, action: String) {
    val next = copy(read(context))
    val config = config(next)
    val rule = config.optJSONObject("external") ?: return
    val window = externalWindow(rule, System.currentTimeMillis())
    val day = progress(next, "external", window)
    when (action) {
      "complete" -> day.put("done", true)
      "confirm" -> {
        val kind = rule.getJSONObject("task").getString("kind")
        require(kind == "manual" || kind == "family")
        if (kind == "family") config.getJSONObject("family").put("completed", true)
        day.put("done", true)
      }
      "bonus" -> day.put("bonus", (day.optLong("bonus") + 5 * 60_000L).coerceAtMost(1440 * 60_000L))
      "suspend" -> day.put("suspended", true)
      "resume" -> day.put("suspended", false)
      else -> error("Unknown parents action")
    }
    write(context, next.put("external", day))
  }

  private fun validateSchedule(schedule: JSONObject) {
    require(schedule.getInt("start") in 0..1439 && schedule.getInt("end") in 0..1439)
    require(schedule.getJSONArray("days").ints().let { it.isNotEmpty() && it.all { day -> day in 0..6 } })
  }
}
