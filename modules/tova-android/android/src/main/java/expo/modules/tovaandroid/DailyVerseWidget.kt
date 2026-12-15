package expo.modules.tovaandroid

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import java.util.Calendar
import java.util.GregorianCalendar
import java.util.TimeZone
import org.json.JSONArray
import org.json.JSONException

class DailyVerseWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    update(context, manager, ids)
  }

  override fun onReceive(context: Context, intent: Intent) {
    super.onReceive(context, intent)
    if (intent.action == Intent.ACTION_TIME_CHANGED || intent.action == Intent.ACTION_TIMEZONE_CHANGED ||
      intent.action == ACTION_REFRESH) {
      refresh(context)
    }
  }

  override fun onDisabled(context: Context) {
    cancelRefreshIfUnused(context)
    super.onDisabled(context)
  }

  companion object {
    private const val ACTION_REFRESH = "expo.modules.tovaandroid.REFRESH_VERSE_WIDGET"

    fun refresh(context: Context) {
      val manager = AppWidgetManager.getInstance(context) ?: return
      update(context, manager, manager.getAppWidgetIds(ComponentName(context, DailyVerseWidget::class.java)))
      update(context, manager, manager.getAppWidgetIds(ComponentName(context, DailyVerseWidgetSmall::class.java)), small = true)
    }

    // The alarm serves both widget sizes, so cancel it only when neither is on the home screen.
    internal fun cancelRefreshIfUnused(context: Context) {
      val manager = AppWidgetManager.getInstance(context) ?: return
      val remaining = listOf(DailyVerseWidget::class.java, DailyVerseWidgetSmall::class.java)
        .sumOf { manager.getAppWidgetIds(ComponentName(context, it)).size }
      if (remaining == 0) context.getSystemService(AlarmManager::class.java)?.cancel(refreshIntent(context))
    }

    internal fun update(context: Context, manager: AppWidgetManager, ids: IntArray, small: Boolean = false) {
      if (ids.isEmpty()) return

      val strings = context.tovaLanguage()
      val verse = todaysVerse(context)
      val layout = if (small) R.layout.tova_verse_widget_small else R.layout.tova_verse_widget
      val views = RemoteViews(context.packageName, layout).apply {
        setImageViewResource(R.id.tova_widget_scenery, currentScenery())
        setTextViewText(R.id.tova_widget_title, strings.getText(R.string.tova_widget_title))
        setTextViewText(R.id.tova_widget_verse, verse?.first ?: strings.getText(R.string.tova_widget_open))
        setTextViewText(R.id.tova_widget_reference, verse?.second.orEmpty())
        context.tovaIntent("moment/current")?.let { intent ->
          val open = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
          setOnClickPendingIntent(R.id.tova_widget_root, open)
        }
      }
      manager.updateAppWidget(ids, views)
      scheduleNextRefresh(context)
    }

    // The verse changes at midnight and the scenery at 05:00, 12:00 and 18:00.
    // An inexact alarm is enough because the widget only needs to be right when the screen turns on.
    private fun scheduleNextRefresh(context: Context) {
      val alarms = context.getSystemService(AlarmManager::class.java) ?: return
      val next = Calendar.getInstance().apply {
        val nextHour = listOf(5, 12, 18).firstOrNull { it > get(Calendar.HOUR_OF_DAY) }
        if (nextHour == null) add(Calendar.DAY_OF_MONTH, 1)
        set(Calendar.HOUR_OF_DAY, nextHour ?: 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
      }
      alarms.set(AlarmManager.RTC, next.timeInMillis, refreshIntent(context))
    }

    private fun refreshIntent(context: Context): PendingIntent =
      PendingIntent.getBroadcast(
        context,
        0,
        Intent(context, DailyVerseWidget::class.java).setAction(ACTION_REFRESH),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )

    private fun todaysVerse(context: Context): Pair<String, String>? {
      val prefs = context.tovaPreferences()
      val raw = prefs.getString("verses", null) ?: return null
      return try {
        val verses = JSONArray(raw)
        if (verses.length() == 0) return null
        val local = GregorianCalendar()
        val utc = GregorianCalendar(TimeZone.getTimeZone("UTC")).apply {
          clear()
          set(local.get(Calendar.YEAR), local.get(Calendar.MONTH), local.get(Calendar.DAY_OF_MONTH))
        }
        val elapsedDays = (utc.timeInMillis - prefs.getLong("verseRotationStart", 0)) / 86_400_000
        val index = Math.floorMod(elapsedDays, verses.length().toLong()).toInt()
        val verse = verses.getJSONObject(index)
        verse.getString("verse") to verse.getString("reference")
      } catch (_: JSONException) {
        null
      }
    }
  }
}
