package expo.modules.tovaandroid

import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.widget.Button

class QuietShieldService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private val prefs by lazy { tovaPreferences() }
  private val power by lazy { checkNotNull(getSystemService(PowerManager::class.java)) }
  private val keyguard by lazy { checkNotNull(getSystemService(KeyguardManager::class.java)) }
  private val usage by lazy { checkNotNull(getSystemService(UsageStatsManager::class.java)) }
  private val windows by lazy { checkNotNull(getSystemService(WindowManager::class.java)) }
  private var foregroundPackage: String? = null
  private var foregroundClass: String? = null
  private var lastCheckedAt = 0L
  private var overlay: View? = null

  private val checkApps = object : Runnable {
    override fun run() {
      val selected = prefs.getStringSet("shieldApps", emptySet()).orEmpty()
      if (selected.isEmpty() || !hasUsageAccess() || !Settings.canDrawOverlays(this@QuietShieldService)) {
        stopSelf()
        return
      }

      val now = System.currentTimeMillis()
      val finished = prefs.getString("completedDay", "") == todayKey()
      val canMonitor = !finished && power.isInteractive && !keyguard.isKeyguardLocked
      if (canMonitor) {
        try {
          readForegroundApp(now)
          val activePackage = foregroundPackage
          if (activePackage != null && activePackage in selected) showOverlay() else hideOverlay()
        } catch (_: SecurityException) {
          stopSelf()
          return
        } catch (_: WindowManager.BadTokenException) {
          stopSelf()
          return
        }
      } else {
        foregroundPackage = null
        foregroundClass = null
        hideOverlay()
      }

      lastCheckedAt = now
      handler.postDelayed(this, when {
        canMonitor -> 650L
        finished -> 15_000L
        else -> 2_000L
      })
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == STOP_ACTION) {
      stopSelf()
      return START_NOT_STICKY
    }

    val notification = createNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
    running = true
    handler.removeCallbacks(checkApps)
    handler.post(checkApps)
    return START_NOT_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(checkApps)
    hideOverlay()
    running = false
    super.onDestroy()
  }

  private fun readForegroundApp(now: Long) {
    val begin = if (lastCheckedAt > 0 && lastCheckedAt < now) lastCheckedAt else now - 2_000
    val events = usage.queryEvents(begin, now) ?: return
    val event = UsageEvents.Event()
    while (events.hasNextEvent()) {
      if (!events.getNextEvent(event)) break
      when (event.eventType) {
        UsageEvents.Event.ACTIVITY_RESUMED -> {
          foregroundPackage = event.packageName
          foregroundClass = event.className
        }
        UsageEvents.Event.ACTIVITY_PAUSED, UsageEvents.Event.ACTIVITY_STOPPED -> {
          if (foregroundPackage == event.packageName && foregroundClass == event.className) {
            foregroundPackage = null
            foregroundClass = null
          }
        }
      }
    }
  }

  private fun createNotification(): Notification {
    val strings = tovaLanguage()
    val openIntent = momentIntent("current")?.let {
      PendingIntent.getActivity(this, 1, it, PendingIntent.FLAG_IMMUTABLE)
    }
    val stopIntent = PendingIntent.getService(
      this, 2, Intent(this, QuietShieldService::class.java).setAction(STOP_ACTION),
      PendingIntent.FLAG_IMMUTABLE,
    )
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        CHANNEL_ID, strings.getString(R.string.tova_shield_title), NotificationManager.IMPORTANCE_LOW,
      )
      checkNotNull(getSystemService(NotificationManager::class.java)).createNotificationChannel(channel)
      Notification.Builder(this, CHANNEL_ID)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(this)
    }
    return builder
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setContentTitle(strings.getText(R.string.tova_shield_title))
      .setContentText(strings.getText(R.string.tova_shield_notification))
      .setContentIntent(openIntent)
      .setOngoing(true)
      .setShowWhen(false)
      .addAction(
        Notification.Action.Builder(null, strings.getText(R.string.tova_shield_stop), stopIntent).build(),
      )
      .build()
  }

  private fun showOverlay() {
    if (overlay != null) return
    val view = LayoutInflater.from(tovaLanguage()).inflate(R.layout.tova_shield_overlay, null)
    view.findViewById<Button>(R.id.tova_shield_open).setOnClickListener {
      momentIntent("current")?.let { intent ->
        startActivity(intent)
        foregroundPackage = null
        foregroundClass = null
        hideOverlay()
      }
    }
    view.findViewById<Button>(R.id.tova_shield_stop).setOnClickListener { stopSelf() }
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.OPAQUE,
    )
    windows.addView(view, params)
    overlay = view
  }

  private fun hideOverlay() {
    val view = overlay ?: return
    overlay = null
    if (view.isAttachedToWindow) windows.removeView(view)
  }

  companion object {
    private const val CHANNEL_ID = "tova-quiet-shield"
    private const val NOTIFICATION_ID = 24875
    private const val STOP_ACTION = "expo.modules.tovaandroid.STOP_QUIET_SHIELD"

    @Volatile
    var running = false
      private set
  }
}
