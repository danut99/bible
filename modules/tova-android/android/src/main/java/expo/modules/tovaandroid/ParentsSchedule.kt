package expo.modules.tovaandroid

import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import org.json.JSONObject

internal data class ParentsWindow(
  val day: String, val scheduled: Boolean, val open: Boolean, val reset: Long, val opens: Long, val closes: Long,
)

internal fun parentsDay(time: Long, zone: TimeZone): String =
  SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { timeZone = zone }.format(Date(time))

internal fun parentsDate(time: Long, zone: TimeZone, dayOffset: Int = 0, minute: Int = 0): Calendar =
  Calendar.getInstance(zone).apply {
    timeInMillis = time
    add(Calendar.DAY_OF_MONTH, dayOffset)
    set(Calendar.HOUR_OF_DAY, minute / 60)
    set(Calendar.MINUTE, minute % 60)
    set(Calendar.SECOND, 0)
    set(Calendar.MILLISECOND, 0)
  }

internal fun parentsWindow(schedule: JSONObject?, time: Long, zone: TimeZone = TimeZone.getDefault()): ParentsWindow {
  val start = schedule?.getInt("start") ?: 0
  val end = schedule?.getInt("end") ?: 0
  val allDay = start == end
  val overnight = start > end
  // Calendar resolves a skipped wall-clock time forward and chooses the later occurrence of a repeated hour.
  val dayOffset = if (overnight && time < parentsDate(time, zone, minute = end).timeInMillis) -1 else 0
  val day = parentsDate(time, zone, dayOffset)
  val opens = parentsDate(time, zone, dayOffset, if (allDay) 0 else start).timeInMillis
  val closes = parentsDate(time, zone, dayOffset + if (overnight || allDay) 1 else 0,
    if (allDay) 0 else end).timeInMillis
  val reset = if (overnight) closes else parentsDate(time, zone, dayOffset + 1).timeInMillis
  val days = schedule?.getJSONArray("days")?.ints()
  val scheduled = days == null || day.get(Calendar.DAY_OF_WEEK) - 1 in days
  return ParentsWindow(parentsDay(day.timeInMillis, zone), scheduled, scheduled && time >= opens && time < closes, reset, opens, closes)
}

internal fun org.json.JSONArray.ints() = (0 until length()).map { getInt(it) }
