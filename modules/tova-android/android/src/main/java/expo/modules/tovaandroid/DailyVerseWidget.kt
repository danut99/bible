package expo.modules.tovaandroid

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
    if (intent.action == Intent.ACTION_TIME_CHANGED || intent.action == Intent.ACTION_TIMEZONE_CHANGED) {
      refresh(context)
    }
  }

  companion object {
    fun refresh(context: Context) {
      val manager = AppWidgetManager.getInstance(context) ?: return
      val ids = manager.getAppWidgetIds(ComponentName(context, DailyVerseWidget::class.java))
      update(context, manager, ids)
    }

    private fun update(context: Context, manager: AppWidgetManager, ids: IntArray) {
      if (ids.isEmpty()) return

      val strings = context.tovaLanguage()
      val verse = todaysVerse(context)
      val views = RemoteViews(context.packageName, R.layout.tova_verse_widget).apply {
        setImageViewResource(R.id.tova_widget_scenery, currentScenery())
        setTextViewText(R.id.tova_widget_title, strings.getText(R.string.tova_widget_title))
        setTextViewText(R.id.tova_widget_verse, verse?.first ?: strings.getText(R.string.tova_widget_open))
        setTextViewText(R.id.tova_widget_reference, verse?.second.orEmpty())
        context.tovaIntent("moment/morning")?.let { intent ->
          val open = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
          setOnClickPendingIntent(R.id.tova_widget_root, open)
        }
      }
      manager.updateAppWidget(ids, views)
    }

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
