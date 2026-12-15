package expo.modules.tovaandroid

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import android.util.Base64
import java.io.File
import java.io.FileNotFoundException
import java.security.KeyStore
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.SecretKey
import org.json.JSONObject

internal object ParentsPin {
  private const val KEYSTORE = "AndroidKeyStore"
  private const val KEY_ALIAS = "tova.parents.pin.v1"
  private const val MAX_ATTEMPTS = 5
  private const val RETRY_DELAY_MS = 30_000L

  @Synchronized
  fun isConfigured(context: Context): Boolean = read(context) != null

  @Synchronized
  fun create(context: Context, pin: String): Boolean {
    require(pin.isValidPin())
    if (read(context) != null) return false

    val verifier = Base64.encodeToString(sign(pin, createKeyIfMissing = true), Base64.NO_WRAP)
    write(context, JSONObject().put("verifier", verifier))
    return true
  }

  @Synchronized
  fun verify(context: Context, pin: String): String = verifySecret(context, pin, false)

  @Synchronized
  fun recover(context: Context, code: String, pin: String): Pair<String, String?> {
    val result = verifySecret(context, code.replace("-", "").uppercase(java.util.Locale.ROOT), true)
    if (result != "accepted") return result to null
    require(pin.isValidPin())
    return result to replace(context, pin)
  }

  @Synchronized
  fun replace(context: Context, pin: String): String {
    require(pin.isValidPin())
    val record = checkNotNull(read(context))
    record.put("verifier", encode(sign(pin)))
    record.remove("attempts")
    record.remove("retryAfter")
    return addRecovery(context, record)
  }

  @Synchronized
  fun addRecoveryIfMissing(context: Context): String? {
    val record = checkNotNull(read(context))
    return if (record.has("recovery")) null else addRecovery(context, record)
  }

  @Synchronized
  fun rotateRecovery(context: Context): String = addRecovery(context, checkNotNull(read(context)))

  @Synchronized
  fun disable(context: Context) {
    file(context).delete()
    check(read(context) == null)
  }

  private fun addRecovery(context: Context, record: JSONObject): String {
    val random = ByteArray(10).also(SecureRandom()::nextBytes)
    val code = random.joinToString("") { "%02X".format(it.toInt() and 255) }
    record.put("recovery", encode(sign("recovery:$code")))
    write(context, record)
    return code.chunked(5).joinToString("-")
  }

  private fun encode(bytes: ByteArray) = Base64.encodeToString(bytes, Base64.NO_WRAP)

  private fun verifySecret(context: Context, secret: String, recovery: Boolean): String {
    require(if (recovery) secret.matches(Regex("[A-F0-9]{20}")) else secret.isValidPin())
    val record = read(context) ?: return "missing"
    val now = System.currentTimeMillis()
    val retryAfter = record.optLong("retryAfter")
    if (now < retryAfter) return "wait"

    val verifier = if (recovery) record.optString("recovery") else record.getString("verifier")
    val expected = Base64.decode(verifier, Base64.NO_WRAP)
    if (MessageDigest.isEqual(expected, sign(if (recovery) "recovery:$secret" else secret))) {
      if (record.has("attempts") || record.has("retryAfter")) {
        record.remove("attempts")
        record.remove("retryAfter")
        write(context, record)
      }
      return "accepted"
    }

    val attempts = record.optInt("attempts") + 1
    val wait = attempts >= MAX_ATTEMPTS
    record.put("attempts", if (wait) 0 else attempts)
    record.put("retryAfter", if (wait) now + RETRY_DELAY_MS else 0L)
    write(context, record)
    return if (wait) "wait" else "incorrect"
  }

  private fun sign(pin: String, createKeyIfMissing: Boolean = false): ByteArray {
    val store = KeyStore.getInstance(KEYSTORE).apply { load(null) }
    val existing = store.getKey(KEY_ALIAS, null) as? SecretKey
    val key = existing ?: run {
      check(createKeyIfMissing) { "Parents PIN key unavailable" }
      KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256, KEYSTORE).apply {
        init(KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_SIGN).build())
      }.generateKey()
    }
    return Mac.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256).apply {
      init(key)
    }.doFinal(pin.toByteArray(Charsets.UTF_8))
  }

  private fun read(context: Context): JSONObject? = try {
    JSONObject(String(file(context).readFully(), Charsets.UTF_8))
  } catch (_: FileNotFoundException) {
    null
  }

  private fun write(context: Context, record: JSONObject) {
    val file = file(context)
    val stream = file.startWrite()
    try {
      stream.write(record.toString().toByteArray(Charsets.UTF_8))
      file.finishWrite(stream)
    } catch (error: Exception) {
      file.failWrite(stream)
      throw error
    }
  }

  private fun file(context: Context): AtomicFile = AtomicFile(File(context.noBackupFilesDir, "parents-pin.json"))

  private fun String.isValidPin(): Boolean = length == 6 && all { it in '0'..'9' }
}
