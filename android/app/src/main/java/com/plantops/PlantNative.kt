package com.plantops

import android.app.Activity
import android.app.KeyguardManager
import android.content.ClipData
import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.Cursor
import android.database.MatrixCursor
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.ExifInterface
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.speech.tts.TextToSpeech
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager
import java.io.File
import java.util.Locale

private const val REQ_PHOTO = 7101
private const val REQ_UNLOCK = 7102
private const val AUTHORITY = "com.plantops.share"

private fun sharedDir(c: Context) = File(c.cacheDir, "shared").apply { mkdirs() }
private fun uriFor(name: String): Uri = Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(name).build()

/** Phone features used by the app: camera, GPS, sharing, printing, voice and screen-lock. */
class PlantNative(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx), ActivityEventListener {
    private var photo: Promise? = null
    private var unlockPromise: Promise? = null
    private var tts: TextToSpeech? = null
    private var printView: WebView? = null

    init { ctx.addActivityEventListener(this) }

    override fun getName() = "PlantNative"

    private fun chooser(i: Intent, title: String) {
        ctx.currentActivity?.startActivity(Intent.createChooser(i, title))
    }

    @ReactMethod
    fun shareText(title: String, text: String) =
        chooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TEXT, text), title)

    @ReactMethod
    fun shareCsv(name: String, content: String) {
        val safe = name.replace(Regex("[^A-Za-z0-9._-]"), "_")
        File(sharedDir(ctx), safe).writeText("\uFEFF$content")
        val uri = uriFor(safe)
        val i = Intent(Intent.ACTION_SEND).setType("text/csv").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        i.clipData = ClipData.newRawUri(safe, uri)
        chooser(i, safe)
    }

    @ReactMethod
    fun printHtml(title: String, html: String) {
        val activity = ctx.currentActivity ?: return
        activity.runOnUiThread {
            val view = WebView(activity)
            view.webViewClient = object : WebViewClient() {
                override fun onPageFinished(v: WebView, url: String) {
                    (activity.getSystemService(Context.PRINT_SERVICE) as PrintManager)
                        .print(title, v.createPrintDocumentAdapter(title), PrintAttributes.Builder().build())
                }
            }
            view.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null)
            printView = view
        }
    }

    @ReactMethod
    fun speak(text: String, lang: String) {
        fun say() {
            val t = tts ?: return
            if (t.setLanguage(Locale(lang, "IN")) < TextToSpeech.LANG_AVAILABLE) {
                Handler(Looper.getMainLooper()).post { Toast.makeText(ctx, "Voice for this language is not installed on the phone", Toast.LENGTH_LONG).show() }
            } else t.speak(text, TextToSpeech.QUEUE_FLUSH, null, "read")
        }
        if (tts == null) tts = TextToSpeech(ctx) { if (it == TextToSpeech.SUCCESS) say() } else say()
    }

    @ReactMethod
    fun takePhoto(promise: Promise) {
        val activity = ctx.currentActivity ?: return promise.resolve(null)
        photo?.resolve(null)
        photo = promise
        File(sharedDir(ctx), "capture.jpg").delete()
        val out = uriFor("capture.jpg")
        val cam = Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, out)
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
        cam.clipData = ClipData.newRawUri("photo", out)
        try {
            activity.startActivityForResult(cam, REQ_PHOTO)
        } catch (e: Exception) {
            photo = null
            promise.resolve(null)
        }
    }

    /** Shrinks and straightens the camera image and keeps it in app storage. */
    private fun savePhoto(): String? {
        val src = File(sharedDir(ctx), "capture.jpg")
        if (src.length() == 0L) return null
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(src.path, bounds)
        var sample = 1
        while (maxOf(bounds.outWidth, bounds.outHeight) / (sample * 2) >= 900) sample *= 2
        var bmp = BitmapFactory.decodeFile(src.path, BitmapFactory.Options().apply { inSampleSize = sample }) ?: return null
        val angle = when (ExifInterface(src.path).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) {
            6 -> 90f
            3 -> 180f
            8 -> 270f
            else -> 0f
        }
        if (angle != 0f) bmp = Bitmap.createBitmap(bmp, 0, 0, bmp.width, bmp.height, Matrix().apply { postRotate(angle) }, true)
        val file = File(ctx.filesDir, "photo-${System.currentTimeMillis()}.jpg")
        file.outputStream().use { bmp.compress(Bitmap.CompressFormat.JPEG, 75, it) }
        return Uri.fromFile(file).toString()
    }

    @ReactMethod
    fun readText(uri: String, promise: Promise) {
        try {
            val text = ctx.contentResolver.openInputStream(Uri.parse(uri))!!.use { it.readBytes() }
            if (text.size > 1_000_000) promise.reject("size", "That file is too large")
            else promise.resolve(String(text, Charsets.UTF_8).removePrefix("\uFEFF"))
        } catch (e: Exception) {
            promise.reject("read", "Could not read the file")
        }
    }

    @ReactMethod
    fun getLocation(promise: Promise) {
        val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val providers = listOf("fused", LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)
            .filter { runCatching { lm.isProviderEnabled(it) }.getOrDefault(false) }
        if (providers.isEmpty()) return promise.resolve(null)
        val main = Handler(Looper.getMainLooper())
        var done = false
        lateinit var listener: LocationListener
        fun finish(l: Location?) {
            if (done) return
            done = true
            lm.removeUpdates(listener)
            if (l == null) return promise.resolve(null)
            promise.resolve(Arguments.createMap().apply {
                putDouble("lat", l.latitude)
                putDouble("lng", l.longitude)
                putDouble("acc", Math.round(l.accuracy).toDouble())
            })
        }
        listener = object : LocationListener {
            override fun onLocationChanged(location: Location) = finish(location)
            override fun onProviderDisabled(provider: String) {}
            override fun onProviderEnabled(provider: String) {}
            @Deprecated("Deprecated in Java")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
        }
        try {
            main.post { providers.forEach { runCatching { lm.requestLocationUpdates(it, 0L, 0f, listener) } } }
            main.postDelayed({ finish(null) }, 12000)
        } catch (e: SecurityException) {
            promise.resolve(null)
        }
    }

    private fun prefs() = ctx.getSharedPreferences("app", Context.MODE_PRIVATE)
    private fun keyguard() = ctx.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager

    @ReactMethod
    fun getLock(promise: Promise) = promise.resolve(prefs().getBoolean("lock", false) && keyguard().isDeviceSecure)

    @ReactMethod
    fun setLock(on: Boolean, promise: Promise) {
        if (on && !keyguard().isDeviceSecure) return promise.resolve(false)
        prefs().edit().putBoolean("lock", on).apply()
        promise.resolve(true)
    }

    @Suppress("DEPRECATION")
    @ReactMethod
    fun unlock(promise: Promise) {
        val activity = ctx.currentActivity
        val i = keyguard().createConfirmDeviceCredentialIntent("PlantOps is locked", "Confirm it is you")
        if (activity == null || i == null) return promise.resolve(true)
        unlockPromise?.resolve(false)
        unlockPromise = promise
        activity.startActivityForResult(i, REQ_UNLOCK)
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQ_PHOTO) {
            photo?.resolve(if (resultCode == Activity.RESULT_OK) runCatching { savePhoto() }.getOrNull() else null)
            photo = null
        } else if (requestCode == REQ_UNLOCK) {
            unlockPromise?.resolve(resultCode == Activity.RESULT_OK)
            unlockPromise = null
        }
    }

    override fun onNewIntent(intent: Intent) {}
}

class PlantPackage : ReactPackage {
    @Deprecated("Legacy module registration")
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(PlantNative(reactContext))
    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}

/** Hands the camera photo and exported files to other apps. Only the cache/shared folder is reachable. */
class ShareProvider : ContentProvider() {
    private fun file(uri: Uri) = File(sharedDir(context!!), File(uri.lastPathSegment ?: "").name)
    override fun onCreate() = true
    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor = ParcelFileDescriptor.open(file(uri), ParcelFileDescriptor.parseMode(mode))
    override fun getType(uri: Uri) = if (file(uri).name.endsWith(".csv")) "text/csv" else "image/jpeg"
    override fun query(uri: Uri, projection: Array<out String>?, selection: String?, args: Array<out String>?, sort: String?): Cursor {
        val cols: Array<String> = projection?.map { it }?.toTypedArray() ?: arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)
        val f = file(uri)
        return MatrixCursor(cols).apply {
            addRow(cols.map<String, Any?> { if (it == OpenableColumns.DISPLAY_NAME) f.name else if (it == OpenableColumns.SIZE) f.length() else null }.toTypedArray())
        }
    }
    override fun insert(uri: Uri, values: ContentValues?): Uri? = null
    override fun delete(uri: Uri, selection: String?, args: Array<out String>?) = 0
    override fun update(uri: Uri, values: ContentValues?, selection: String?, args: Array<out String>?) = 0
}
