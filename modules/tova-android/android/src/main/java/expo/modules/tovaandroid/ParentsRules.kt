package expo.modules.tovaandroid

import android.content.Context
import android.provider.Settings
import android.util.AtomicFile
import java.io.File
import java.io.FileNotFoundException
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone
import org.json.JSONArray
import org.json.JSONObject

internal fun JSONArray.strings() = (0 until length()).map { getString(it) }

internal object ParentsRules {
  private var stored: JSONObject? = null
  private const val TASK_AFTER_LIMIT_DONE = "taskAfterLimitDone"

  private fun file(context: Context) = AtomicFile(File(context.noBackupFilesDir, "parents-rules.json"))

  private fun read(context: Context): JSONObject = stored ?: try {
    JSONObject(String(file(context).readFully(), Charsets.UTF_8)).also {
      it.remove("tova")
      it.optJSONObject("config")?.remove("tova")
      stored = it
    }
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
  private fun config(record: JSONObject) = record.optJSONObject("config") ?: emptyConfig()
  private fun allows(config: JSONObject, id: String) = config.optJSONArray("allowed")?.strings()?.contains(id) ?: true
  private fun enabled(context: Context, record: JSONObject): Boolean =
    if (record.has("modeEnabled")) record.getBoolean("modeEnabled")
    else record.has("config") && ParentsPin.isConfigured(context)

  @Synchronized
  fun clear(context: Context) = write(context, JSONObject())

  @Synchronized
  fun setMode(context: Context, active: Boolean) {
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

  private fun externalRemaining(rule: JSONObject, day: JSONObject): Long =
    (rule.getInt("minutes") * 60_000L + day.optLong("bonus") - day.optLong("used")).coerceAtLeast(0)

  private fun markExternalTaskDone(record: JSONObject, rule: JSONObject, time: Long): Boolean {
    val day = progress(record, "external", externalWindow(rule, time))
    if (day.optBoolean("suspended") || externalRemaining(rule, day) > 0L || day.optBoolean(TASK_AFTER_LIMIT_DONE)) {
      return false
    }
    record.put("external", day.put(TASK_AFTER_LIMIT_DONE, true))
    return true
  }

  data class External(val status: String, val remaining: Long = 0, val reset: Long = 0, val task: String = "",
    val title: String = "", val day: String = "", val closes: Long = 0, val revision: Long = 0, val reward: Int = 0)

  // The child's apps stay paused until today's story is finished, when the parent asks for it.
  private fun lessonPending(config: JSONObject, rule: JSONObject, time: Long): Boolean {
    if (!rule.optBoolean("unlockLesson")) return false
    val lesson = config.optJSONObject("lesson")
    return lesson == null || lesson.optString("day") != parentsDay(time, TimeZone.getDefault()) || lesson.isNull("answer")
  }

  // Bible in Brief episodes earn extra minutes after the daily time runs out, up to the parent's daily cap.
  private fun overviewRewardsLeft(task: JSONObject, day: JSONObject) =
    task.getString("kind") == "overview" && (day.optJSONArray("overviewRead")?.length() ?: 0) < task.optInt("max", 2)

  private fun external(context: Context, record: JSONObject, time: Long, checkPermissions: Boolean): External {
    if (!enabled(context, record)) return External("off")
    val rule = config(record).optJSONObject("external") ?: return External("off")
    val window = externalWindow(rule, time)
    val day = progress(record, "external", window)
    val task = rule.getJSONObject("task")
    val remaining = externalRemaining(rule, day)
    val taskOpen = if (task.getString("kind") == "overview") overviewRewardsLeft(task, day)
      else !day.optBoolean(TASK_AFTER_LIMIT_DONE)
    val status = when {
      checkPermissions && (!context.hasUsageAccess() || !Settings.canDrawOverlays(context)) -> "permissions"
      day.optBoolean("suspended") -> "suspended"
      lessonPending(config(record), rule, time) -> "lesson"
      remaining == 0L && taskOpen -> "task"
      !window.open -> "outside"
      remaining == 0L -> "exhausted"
      else -> "allowed"
    }
    return External(status, remaining, window.reset, task.getString("kind"), task.optString("title"),
      window.day, window.closes, record.optLong("externalRevision"), task.optInt("minutes", 15))
  }

  @Synchronized
  fun external(context: Context, time: Long) = external(context, read(context), time, checkPermissions = false)

  @Synchronized
  fun quietMomentAvailable(context: Context): Boolean {
    val record = read(context)
    return !enabled(context, record) || allows(config(record), "moment:" + currentMoment())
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
  fun childState(context: Context): String {
    val record = read(context)
    val active = enabled(context, record)
    val config = config(record)
    val time = System.currentTimeMillis()
    val external = external(context, record, time, checkPermissions = true)
    val rule = config.optJSONObject("external")
    val overviewRead = if (rule == null) 0
      else progress(record, "external", externalWindow(rule, time)).optJSONArray("overviewRead")?.length() ?: 0
    return JSONObject().put("config", config).put("protected", active)
      .put("externalStatus", external.status).put("externalRemaining", external.remaining)
      .put("externalProgress", overviewRead)
      .put("nextReset", external.reset)
      .put("familyProgress", record.optJSONObject("familyProgress") ?: JSONObject()).toString()
  }

  @Synchronized
  fun update(context: Context, raw: String) {
    require(raw.length <= 32_000)
    val changes = JSONObject(raw)
    val nextConfig = copy(config(read(context)))
    changes.keys().forEach { key ->
      require(key in setOf("allowed", "bibleReading", "family", "lesson", "lessonPlan", "familyPlan", "external"))
      if (key == "bibleReading") require(changes.get(key) is Boolean)
      nextConfig.put(key, changes.get(key))
    }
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
      require(task?.getString("kind") in setOf("moment", "activity", "family", "manual", "overview"))
      if (task?.getString("kind") == "overview") {
        require(task.getInt("minutes") in 5..60 && task.getInt("max") in 1..3 && allows(nextConfig, "bible-overview"))
      }
      if (rule.has("unlockLesson")) require(rule.get("unlockLesson") is Boolean)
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
    if (!nextConfig.isNull("familyPlan")) validateFamilyPlan(nextConfig, today)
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

    val next = copy(read(context))
    val old = config(next)
    val oldRule = old.optJSONObject("external")
    val oldFamily = old.optJSONObject("family")
    val taskChanged = oldRule?.optJSONObject("task")?.toString() != task?.toString()
    val familyChanged = oldFamily?.optString("storyId") != family?.optString("storyId") ||
      oldFamily?.optString("question") != family?.optString("question")
    if (taskChanged || (familyChanged && task?.optString("kind") == "family")) {
      next.optJSONObject("external")?.remove(TASK_AFTER_LIMIT_DONE)
    }
    if (oldRule?.toString() != rule?.toString() || (familyChanged && task?.optString("kind") == "family")) {
      next.put("externalRevision", next.optLong("externalRevision") + 1)
    }
    if (task?.optString("kind") == "family" && family?.optBoolean("completed") == true &&
      oldFamily?.optBoolean("completed") != true && !familyChanged && enabled(context, next)) {
      markExternalTaskDone(next, rule, System.currentTimeMillis())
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
    val familyPlan = config.optJSONObject("familyPlan")
    val familyIndex = familyPlanIndex(familyPlan, day)
    val lessonPlan = config.optJSONArray("lessonPlan")
    if (familyPlan != null && familyIndex >= 0) {
      require(familyPlan.getJSONArray("stories").getString(familyIndex) == storyId)
    } else if (lessonPlan != null) {
      val weekday = Calendar.getInstance().get(Calendar.DAY_OF_WEEK) - 1
      require(lessonPlan.isNull(weekday) || lessonPlan.getString(weekday) == storyId)
    }
    val lesson = config.optJSONObject("lesson")
    val current = if (lesson != null && lesson.optString("day") == day && lesson.optString("storyId") == storyId) lesson
      else JSONObject().put("day", day).put("storyId", storyId).put("answer", JSONObject.NULL).also {
        config.put("lesson", it)
      }
    if (current.isNull("answer")) current.put("answer", answer)
    val report = familyProgressDay(next, day)
    val lessons = report.optJSONArray("lessons")?.strings().orEmpty()
    report.put("lessons", JSONArray((lessons + storyId).distinct()))
    val rule = config.optJSONObject("external")
    val task = rule?.getJSONObject("task")
    if (task?.optString("kind") == "activity" && task.optString("activityId") == "feed:$storyId") {
      markExternalTaskDone(next, rule, System.currentTimeMillis())
    }
    write(context, next)
  }

  @Synchronized
  fun recordFamilyAction(context: Context, day: String, action: String, key: String) {
    val record = read(context)
    require(enabled(context, record) && day == parentsDay(System.currentTimeMillis(), TimeZone.getDefault()))
    val plan = config(record).getJSONObject("familyPlan")
    val index = familyPlanIndex(plan, day)
    require(index >= 0)
    val expected = when (action) {
      "message" -> plan.getJSONArray("messages").getString(index).let {
        require(it.isNotBlank())
        it.hashCode().toString()
      }
      "together" -> {
        require(index == plan.getInt("togetherDay"))
        plan.getString("theme") + ":" + plan.getJSONArray("stories").getString(index)
      }
      else -> error("Unknown family activity")
    }
    require(key == expected)
    if (record.optJSONObject("familyProgress")?.optJSONObject(day)?.optString(action) == key) return
    val next = copy(record)
    familyProgressDay(next, day).put(action, key)
    write(context, next)
  }

  private fun familyProgressDay(record: JSONObject, day: String): JSONObject {
    val report = record.optJSONObject("familyProgress") ?: JSONObject().also { record.put("familyProgress", it) }
    val entry = report.optJSONObject(day) ?: JSONObject().also { report.put(day, it) }
    report.keys().asSequence().filter { it != day }.sortedDescending().drop(34).toList().forEach { report.remove(it) }
    return entry
  }

  private fun familyPlanDate() = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
    timeZone = TimeZone.getTimeZone("UTC")
    isLenient = false
  }

  private fun familyPlanIndex(plan: JSONObject?, day: String): Int {
    if (plan == null) return -1
    val format = familyPlanDate()
    val calendar = Calendar.getInstance(format.timeZone).apply { time = checkNotNull(format.parse(plan.getString("start"))) }
    repeat(7) { index ->
      if (format.format(calendar.time) == day) return index
      calendar.add(Calendar.DAY_OF_MONTH, 1)
    }
    return -1
  }

  private fun validateFamilyPlan(config: JSONObject, today: String) {
    val plan = config.getJSONObject("familyPlan")
    val start = plan.getString("start")
    val format = familyPlanDate()
    require(start.matches(Regex("[0-9]{4}-[0-9]{2}-[0-9]{2}")))
    val startDate = checkNotNull(format.parse(start))
    require(format.format(startDate) == start)
    val calendar = Calendar.getInstance(format.timeZone).apply { time = startDate }
    require(plan.getString("theme") in setOf("kindness", "honesty", "gratitude"))
    require(plan.getInt("togetherDay") in 0..6)
    val stories = plan.getJSONArray("stories")
    val messages = plan.getJSONArray("messages")
    require(stories.length() == 7 && messages.length() == 7)
    repeat(7) { index ->
      val storyId = stories.getString(index)
      require(storyId.matches(Regex("[a-z0-9_]{1,24}")))
      require(format.format(calendar.time) < today || allows(config, "feed:$storyId"))
      require(messages.get(index) is String && messages.getString(index).length <= 280)
      calendar.add(Calendar.DAY_OF_MONTH, 1)
    }
  }

  @Synchronized
  fun completeActivity(context: Context, activity: String) {
    val record = read(context)
    if (!enabled(context, record)) return
    val config = config(record)
    val rule = config.optJSONObject("external") ?: return
    val task = rule.getJSONObject("task")
    if (task.getString("kind") == "overview") {
      val episode = activity.removePrefix("overview:")
      if (!activity.startsWith("overview:") || !episode.matches(Regex("[a-z0-9-]{1,48}")) || !allows(config, "bible-overview")) return
      val time = System.currentTimeMillis()
      val next = copy(record)
      val day = progress(next, "external", externalWindow(rule, time))
      // Episodes only earn time once the minutes are used up, so time can't be banked in advance.
      if (day.optBoolean("suspended") || externalRemaining(rule, day) > 0L || !overviewRewardsLeft(task, day)) return
      val read = day.optJSONArray("overviewRead")?.strings()?.toMutableSet() ?: mutableSetOf()
      if (!read.add(episode)) return
      day.put("overviewRead", JSONArray(read.toList()))
      day.put("bonus", (day.optLong("bonus") + task.getInt("minutes") * 60_000L).coerceAtMost(1440 * 60_000L))
      write(context, next.put("external", day))
      return
    }
    val valid = when (task.getString("kind")) {
      "moment" -> activity in setOf("moment:morning", "moment:midday", "moment:evening")
      "activity" -> activity == task.optString("activityId")
      else -> false
    }
    if (!valid || !allows(config, activity)) return
    val next = copy(record)
    if (markExternalTaskDone(next, rule, System.currentTimeMillis())) write(context, next)
  }

  @Synchronized
  fun changeProgress(context: Context, action: String) {
    val next = copy(read(context))
    val config = config(next)
    val rule = config.optJSONObject("external") ?: return
    val time = System.currentTimeMillis()
    if (action == "confirm") {
      val kind = rule.getJSONObject("task").getString("kind")
      require(kind == "manual" || kind == "family")
      if (!enabled(context, next) || !markExternalTaskDone(next, rule, time)) return
      if (kind == "family") config.getJSONObject("family").put("completed", true)
      write(context, next)
      return
    }
    val window = externalWindow(rule, time)
    val day = progress(next, "external", window)
    when (action) {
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
