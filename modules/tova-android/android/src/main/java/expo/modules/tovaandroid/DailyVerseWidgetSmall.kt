package expo.modules.tovaandroid

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context

class DailyVerseWidgetSmall : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    DailyVerseWidget.update(context, manager, ids, small = true)
  }

  override fun onDisabled(context: Context) {
    DailyVerseWidget.cancelRefreshIfUnused(context)
    super.onDisabled(context)
  }
}
