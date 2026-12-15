package expo.modules.tovaandroid

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import com.facebook.react.common.LifecycleState
import com.facebook.react.bridge.ReactContext
import java.util.UUID
import org.json.JSONObject

class TovaAndroidModule : Module() {
  private val parentsLock = Any()
  private var parentsSession: String? = null
  private var parentsForeground = false
  private var parentsChildUsage = false
  private val context: Context
    get() = checkNotNull(appContext.reactContext)

  override fun definition() = ModuleDefinition {
    Name("TovaAndroid")

    OnActivityEntersForeground { synchronized(parentsLock) { updateParentsForeground(true) } }
    OnActivityEntersBackground { synchronized(parentsLock) {
      parentsSession = null
      updateParentsForeground(false)
    } }
    OnDestroy { synchronized(parentsLock) {
      parentsSession = null
      if (appContext.reactContext != null) updateParentsForeground(false)
    } }

    AsyncFunction("hasParentsPin") { ParentsPin.isConfigured(context) }

    AsyncFunction("createParentsPin") { pin: String -> ParentsPin.create(context, pin) }

    AsyncFunction("verifyParentsPin") { pin: String -> ParentsPin.verify(context, pin) }

    AsyncFunction("openParentsAccess") { action: String, pin: String, recovery: String ->
      synchronized(parentsLock) {
        check(isForeground())
        val (result, code) = when (action) {
          "create" -> if (ParentsPin.create(context, pin)) {
            ParentsRules.setMode(context, false)
            "accepted" to ParentsPin.addRecoveryIfMissing(context)
          }
            else "alreadyConfigured" to null
          "unlock" -> {
            val result = ParentsPin.verify(context, pin)
            result to if (result == "accepted") ParentsPin.addRecoveryIfMissing(context) else null
          }
          "recover" -> ParentsPin.recover(context, recovery, pin)
          else -> error("Unknown parents access action")
        }
        val response = JSONObject().put("result", result)
        if (result == "accepted") {
          val token = UUID.randomUUID().toString()
          parentsSession = token
          response.put("token", token).put("recovery", code ?: JSONObject.NULL)
        }
        response.toString()
      }
    }

    AsyncFunction("lockParentsAccess") { token: String ->
      synchronized(parentsLock) { if (parentsSession == token) parentsSession = null }
    }

    AsyncFunction("manageParentsAccess") { token: String, action: String, pin: String -> withParents(token) {
      when (action) {
        "change" -> ParentsPin.replace(context, pin)
        "recovery" -> ParentsPin.rotateRecovery(context)
        "disable" -> {
          ParentsRules.clear(context)
          ParentsPin.disable(context)
          parentsSession = null
          reconcileShield()
          ""
        }
        else -> error("Unknown parents access action")
      }
    } }

    AsyncFunction("getParentsChildState") {
      synchronized(parentsLock) {
        updateParentsForeground(isForeground())
        ParentsRules.childState(context)
      }
    }

    AsyncFunction("setParentsChildUsage") { active: Boolean ->
      synchronized(parentsLock) {
        parentsChildUsage = active
        ParentsRules.setForeground(context, parentsForeground && active)
      }
    }

    AsyncFunction("getParentsApps") { token: String -> withParents(token) {
      context.parentsApps().map { (id, label) -> mapOf("id" to id, "label" to label) }
    } }

    AsyncFunction("getParentsUsage") { token: String -> withParents(token) { context.parentsUsageReport() } }

    AsyncFunction("saveParentsConfig") { token: String, config: String -> withParents(token) {
      ParentsRules.update(context, config)
      reconcileShield()
      ParentsRules.childState(context)
    } }

    AsyncFunction("setParentsMode") { token: String, active: Boolean -> withParents(token) {
      ParentsRules.setMode(context, active)
      reconcileShield()
      ParentsRules.childState(context)
    } }

    AsyncFunction("updateParentsProgress") { token: String, action: String -> withParents(token) {
      ParentsRules.changeProgress(context, action)
      ParentsRules.childState(context)
    } }

    AsyncFunction("completeParentsActivity") { activity: String ->
      ParentsRules.completeActivity(context, activity)
      ParentsRules.childState(context)
    }

    AsyncFunction("finishParentsLesson") { day: String, storyId: String, answer: String ->
      ParentsRules.finishLesson(context, day, storyId, answer)
      ParentsRules.childState(context)
    }

    AsyncFunction("syncWidget") { rotationStart: Double, verses: String, language: String ->
      context.tovaPreferences().edit()
        .putLong("verseRotationStart", rotationStart.toLong())
        .putString("verses", verses)
        .putString("language", language)
        .apply()
      DailyVerseWidget.refresh(context)
    }

    AsyncFunction("setShieldCompletedMoments") { day: String, moments: List<String> ->
      context.tovaPreferences().edit()
        .putStringSet("completedMoments", moments.map { "$day:$it" }.toSet())
        .remove("completedDay")
        .apply()
    }

    AsyncFunction("getShieldState") {
      resumeShieldIfEnabled()
      mapOf(
        "usageAccess" to context.hasUsageAccess(),
        "overlayAccess" to Settings.canDrawOverlays(context),
        "running" to shieldEnabled(),
        "selectedApps" to context.selectedShieldPackages().toList(),
        "stillnessChoices" to context.tovaPreferences().getInt("stillnessChoices", 0),
      )
    }

    AsyncFunction("getShieldApps") {
      quietShieldApps.map { (label, packages) ->
        mapOf("label" to label, "packages" to packages, "installed" to packages.any(::canLaunch))
      }
    }

    AsyncFunction("setShieldApps") { packages: List<String> ->
      val selected = packages.intersect(quietShieldPackages)
      context.tovaPreferences().edit().putStringSet("shieldApps", selected).apply()
      if (selected.isEmpty()) {
        context.tovaPreferences().edit().putBoolean("shieldEnabled", false).apply()
        reconcileShield()
      }
      selected.toList()
    }

    AsyncFunction("openUsageAccess") {
      context.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("openOverlayAccess") {
      val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName))
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("startShield") {
      if (!context.canStartShield(context.selectedShieldPackages())) {
        return@AsyncFunction false
      }
      context.startShieldService()
      context.tovaPreferences().edit().putBoolean("shieldEnabled", true).apply()
      true
    }

    AsyncFunction("resumeShield") {
      resumeShieldIfEnabled()
    }

    AsyncFunction("stopShield") {
      context.tovaPreferences().edit().putBoolean("shieldEnabled", false).apply()
      reconcileShield()
      true
    }
  }

  private fun shieldEnabled(): Boolean =
    context.tovaPreferences().getBoolean("shieldEnabled", false)

  private fun resumeShieldIfEnabled() {
    if (!QuietShieldService.running && context.canStartShield()) {
      context.startShieldService()
    }
  }

  private fun reconcileShield() {
    if (context.monitoredPackages().isEmpty()) context.stopService(Intent(context, QuietShieldService::class.java))
    else resumeShieldIfEnabled()
  }

  private fun updateParentsForeground(active: Boolean) {
    if (active == parentsForeground) return
    parentsForeground = active
    ParentsRules.setForeground(context, active && parentsChildUsage)
  }

  private fun isForeground() =
    (appContext.reactContext as? ReactContext)?.lifecycleState == LifecycleState.RESUMED

  private fun <T> withParents(token: String, action: () -> T): T = synchronized(parentsLock) {
    check(parentsSession == token && isForeground())
    action()
  }

  private fun canLaunch(packageName: String): Boolean =
    context.packageManager.getLaunchIntentForPackage(packageName) != null
}
