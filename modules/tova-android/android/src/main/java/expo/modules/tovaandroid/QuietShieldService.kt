package expo.modules.tovaandroid

import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.Settings
import android.view.LayoutInflater
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.widget.Button
import android.widget.ImageView
import android.widget.TextView
import java.text.DateFormat
import java.util.Date
import kotlin.math.abs

class QuietShieldService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private val power by lazy { checkNotNull(getSystemService(PowerManager::class.java)) }
  private val keyguard by lazy { checkNotNull(getSystemService(KeyguardManager::class.java)) }
  private val usage by lazy { checkNotNull(getSystemService(UsageStatsManager::class.java)) }
  private val windows by lazy { checkNotNull(getSystemService(WindowManager::class.java)) }
  private val audio by lazy { checkNotNull(getSystemService(AudioManager::class.java)) }
  private var foregroundPackage: String? = null
  private var foregroundClass: String? = null
  private var lastCheckedAt = 0L
  private var lastElapsed = 0L
  private var charging: ParentsRules.External? = null
  private var chargingLimit: String? = null
  private var canPause = emptySet<String>()
  private var lastParental = emptySet<String>()
  private var checkedPackagesAt = 0L
  private var overlay: View? = null
  private var overlayKey: String? = null
  private var overlayAudioPackage: String? = null
  private var overlayAudioFocus: AudioFocusRequest? = null

  private val screenEvents = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
      handler.removeCallbacks(checkApps)
      handler.post(checkApps)
    }
  }

  private val checkApps = object : Runnable {
    override fun run() {
      val quiet = activeQuietShieldPackages()
      val parental = ParentsRules.externalPackages(this@QuietShieldService)
      val selected = quiet + parental
      if (selected.isEmpty() || !hasUsageAccess() || !Settings.canDrawOverlays(this@QuietShieldService)) {
        stopSelf()
        return
      }

      val now = System.currentTimeMillis()
      val elapsed = SystemClock.elapsedRealtime()
      val interactive = power.isInteractive && !keyguard.isKeyguardLocked
      val clockStable = lastCheckedAt > 0 && abs(now - lastCheckedAt - (elapsed - lastElapsed)) < 2_000
      try {
        if (parental.isNotEmpty() && (parental != lastParental || elapsed >= checkedPackagesAt)) {
          canPause = parentsApps().keys
          checkedPackagesAt = elapsed + 10_000
        }
        lastParental = parental
        val previous = charging
        val previousLimit = chargingLimit
        val previousPackage = foregroundPackage
        val parentalBillable = if (previous != null && interactive) parental.intersect(canPause) else emptySet()
        val limitBillable = if (previousLimit != null && interactive) ShieldLimits.packagesOf(previousLimit) else emptySet()
        val duration = readForegroundApp(now, clockStable, parentalBillable + limitBillable,
          minOf(now, previous?.closes ?: now))
        val bounded = minOf(duration, (elapsed - lastElapsed).coerceIn(0, 2_000))
        if (previous != null && interactive && clockStable && previousPackage in parentalBillable) {
          ParentsRules.chargeExternal(this@QuietShieldService, previous, bounded, lastCheckedAt)
        }
        if (previousLimit != null && interactive && clockStable && previousPackage in limitBillable) {
          ShieldLimits.charge(this@QuietShieldService, previousLimit, bounded)
        }
        val activePackage = foregroundPackage
        val limitLabel = ShieldLimits.labelOf(activePackage)?.takeIf { activePackage in quiet }
        val limitRemaining = limitLabel?.let { ShieldLimits.remaining(this@QuietShieldService, it) }
        val rule = if (interactive && parental.isNotEmpty()) ParentsRules.external(this@QuietShieldService, now) else null
        when {
          !interactive || activePackage == null -> hideOverlay()
          activePackage in parental && activePackage in canPause && rule != null -> {
            when (rule.status) {
              "outside", "lesson", "task", "exhausted" -> showOverlay(activePackage, rule)
              else -> hideOverlay()
            }
          }
          activePackage in quiet && !currentMomentCompleted() && ParentsRules.quietMomentAvailable(this@QuietShieldService) -> showOverlay(activePackage)
          limitLabel != null && limitRemaining == 0L -> showOverlay(activePackage, limit = limitLabel)
          else -> hideOverlay()
        }
        charging = rule?.takeIf { it.status == "allowed" && overlay == null }
        chargingLimit = limitLabel?.takeIf { interactive && overlay == null && limitRemaining != null && limitRemaining > 0L }
      } catch (_: SecurityException) {
        stopSelf()
        return
      } catch (_: WindowManager.BadTokenException) {
        stopSelf()
        return
      }

      lastCheckedAt = now
      lastElapsed = elapsed
      handler.postDelayed(this, if (interactive) 650L else 2_000L)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    registerReceiver(screenEvents, IntentFilter().apply {
      addAction(Intent.ACTION_SCREEN_OFF)
      addAction(Intent.ACTION_SCREEN_ON)
      addAction(Intent.ACTION_USER_PRESENT)
    })
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val notification = createNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
    running = true
    handler.removeCallbacks(checkApps)
    handler.post(checkApps)
    return START_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(checkApps)
    unregisterReceiver(screenEvents)
    hideOverlay()
    running = false
    super.onDestroy()
  }

  private fun readForegroundApp(now: Long, clockStable: Boolean, billable: Set<String>, cutoff: Long): Long {
    val begin = if (clockStable) lastCheckedAt else now - 60 * 60_000
    if (!clockStable) {
      foregroundPackage = null
      foregroundClass = null
    }
    val events = usage.queryEvents(begin, now) ?: run {
      foregroundPackage = null
      foregroundClass = null
      return 0
    }
    var segmentStart = begin
    var duration = 0L
    var interactive = clockStable
    fun countUntil(time: Long) {
      if (interactive && foregroundPackage in billable) {
        duration += (minOf(time, cutoff) - segmentStart).coerceAtLeast(0)
      }
      segmentStart = time
    }
    val event = UsageEvents.Event()
    while (events.hasNextEvent()) {
      if (!events.getNextEvent(event)) break
      countUntil(event.timeStamp)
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
        UsageEvents.Event.SCREEN_NON_INTERACTIVE, UsageEvents.Event.KEYGUARD_SHOWN -> interactive = false
        UsageEvents.Event.SCREEN_INTERACTIVE, UsageEvents.Event.KEYGUARD_HIDDEN -> interactive = clockStable
      }
    }
    countUntil(now)
    return duration
  }

  private fun createNotification(): Notification {
    val strings = tovaLanguage()
    val openIntent = tovaIntent("quiet-shield")?.let {
      PendingIntent.getActivity(this, 1, it, PendingIntent.FLAG_IMMUTABLE)
    }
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
      .build()
  }

  private fun showOverlay(activePackage: String, parent: ParentsRules.External? = null, limit: String? = null) {
    val localized = tovaLanguage()
    val canEarn = limit != null && ShieldLimits.canEarn(this)
    val key = "${parent?.status}:${parent?.task}:${parent?.title}:${parent?.reset}:$limit:$canEarn:${localized.resources.configuration.locales[0]}"
    val previous = overlay
    if (overlayKey == key && previous != null) {
      requestOverlayAudioFocus(activePackage)
      return
    }
    val view = LayoutInflater.from(localized).inflate(R.layout.tova_shield_overlay, null)
    view.findViewById<ImageView>(R.id.tova_shield_scenery).setImageResource(currentScenery())
    val button = view.findViewById<Button>(R.id.tova_shield_open)
    if (parent != null) {
      view.findViewById<View>(R.id.tova_shield_quote).visibility = View.GONE
      view.findViewById<TextView>(R.id.tova_shield_heading_view).setText(R.string.tova_parents_overlay_title)
      val reason = when (parent.status) {
        "outside" -> localized.getString(R.string.tova_parents_outside)
        "lesson" -> localized.getString(R.string.tova_parents_lesson)
        "exhausted" -> {
          val reset = DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT,
            localized.resources.configuration.locales[0]).format(Date(parent.reset))
          localized.getString(R.string.tova_parents_exhausted, reset)
        }
        else -> when (parent.task) {
          "manual" -> localized.getString(R.string.tova_parents_manual, parent.title)
          "family" -> localized.getString(R.string.tova_parents_family)
          "activity" -> localized.getString(R.string.tova_parents_activity)
          "overview" -> localized.getString(R.string.tova_parents_overview, parent.reward)
          else -> localized.getString(R.string.tova_parents_moment)
        }
      }
      view.findViewById<TextView>(R.id.tova_shield_reason).text = if (parent.status == "task") {
        localized.getString(R.string.tova_parents_after_limit, reason)
      } else reason
      if (parent.status == "lesson" || (parent.status == "task" && parent.task != "manual")) button.setText(R.string.tova_parents_open_task)
      else button.visibility = View.GONE
    } else if (limit != null) {
      view.findViewById<View>(R.id.tova_shield_quote).visibility = View.GONE
      view.findViewById<TextView>(R.id.tova_shield_heading_view).setText(R.string.tova_parents_overlay_title)
      view.findViewById<TextView>(R.id.tova_shield_reason).text = if (canEarn) {
        localized.getString(R.string.tova_shield_limit_earn, limit, ShieldLimits.rewardMinutes(this))
      } else localized.getString(R.string.tova_shield_limit_done, limit)
      if (canEarn) button.setText(R.string.tova_shield_open_overview) else button.visibility = View.GONE
    }
    button.setOnClickListener {
      tovaIntent(if (parent != null) "parents/task" else if (limit != null) "overview/next" else "moment/current")?.let { intent ->
        if (parent == null && limit == null) {
          val prefs = tovaPreferences()
          prefs.edit().putInt("stillnessChoices", prefs.getInt("stillnessChoices", 0) + 1).apply()
        }
        startActivity(intent)
        foregroundPackage = null
        foregroundClass = null
        hideOverlay()
      }
    }
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.OPAQUE,
    )
    layOutOverlayEdgeToEdge(view, params)
    windows.addView(view, params)
    overlay = view
    overlayKey = key
    if (previous != null) windows.removeView(previous)
    requestOverlayAudioFocus(activePackage)
  }

  @Suppress("DEPRECATION")
  private fun layOutOverlayEdgeToEdge(view: View, params: WindowManager.LayoutParams) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      params.setFitInsetsTypes(0)
      params.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
      view.setOnApplyWindowInsetsListener { content, insets ->
        val safe = insets.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
        content.setPadding(safe.left, safe.top, safe.right, safe.bottom)
        insets
      }
    } else {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        params.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
      }
      params.flags = params.flags or WindowManager.LayoutParams.FLAG_LAYOUT_INSET_DECOR
      view.systemUiVisibility = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
        View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
      view.fitsSystemWindows = true
    }
  }

  private fun requestOverlayAudioFocus(activePackage: String) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || overlayAudioPackage == activePackage) return
    overlayAudioPackage = activePackage
    // Android 12+ can fade out the previous media owner when it receives a full focus request.
    val request = overlayAudioFocus ?: AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
      .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build())
      .build()
    if (audio.requestAudioFocus(request) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
      overlayAudioFocus = request
    }
  }

  private fun hideOverlay() {
    val view = overlay ?: return
    overlay = null
    overlayKey = null
    overlayAudioPackage = null
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      overlayAudioFocus?.let { audio.abandonAudioFocusRequest(it) }
      overlayAudioFocus = null
    }
    windows.removeView(view)
  }

  companion object {
    private const val CHANNEL_ID = "tova-quiet-shield"
    private const val NOTIFICATION_ID = 24875

    @Volatile
    var running = false
      private set
  }
}
