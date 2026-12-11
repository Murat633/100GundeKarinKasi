package com.karinkasi100.modules

import android.Manifest
import android.content.ContentValues
import android.content.pm.PackageManager
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.ContextCompat
import androidx.glance.appwidget.updateAll
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.karinkasi100.notifications.NotificationHelper
import com.karinkasi100.widgets.LargeWorkoutWidget
import com.karinkasi100.widgets.SmallProgressWidget
import com.karinkasi100.widgets.WidgetDataRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.io.File

class KarinKasiModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun getName(): String = "KarinKasiModule"

    @ReactMethod
    fun syncWidgetData(jsonPayload: String, promise: Promise) {
        scope.launch {
            try {
                WidgetDataRepository.saveSummaryJson(reactContext, jsonPayload)
                SmallProgressWidget().updateAll(reactContext)
                LargeWorkoutWidget().updateAll(reactContext)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("WIDGET_SYNC_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun scheduleDailyNotification(
        hour: Int,
        minute: Int,
        daysMask: Int,
        soundKey: String,
        restDayEnabled: Boolean,
        isRestDayToday: Boolean,
        enabled: Boolean,
        promise: Promise
    ) {
        try {
            NotificationHelper.saveAndSchedule(
                context = reactContext,
                hour = hour,
                minute = minute,
                daysMask = daysMask,
                soundKey = soundKey,
                restDayEnabled = restDayEnabled,
                isRestDayToday = isRestDayToday,
                enabled = enabled
            )
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("NOTIF_SCHEDULE_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun cancelNotifications(promise: Promise) {
        try {
            NotificationHelper.cancelAll(reactContext)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("NOTIF_CANCEL_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun checkNotificationPermission(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            promise.resolve(true)
            return
        }
        val granted = ContextCompat.checkSelfPermission(
            reactContext,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
        promise.resolve(granted)
    }

    @ReactMethod
    fun exportBackupToDownloads(jsonContent: String, fileName: String, promise: Promise) {
        scope.launch {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                        put(MediaStore.Downloads.MIME_TYPE, "application/json")
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    }
                    val resolver = reactContext.contentResolver
                    val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                        ?: throw IllegalStateException("Dosya oluşturulamadı.")
                    resolver.openOutputStream(uri)?.use { stream ->
                        stream.write(jsonContent.toByteArray(Charsets.UTF_8))
                    }
                    promise.resolve("Downloads/$fileName")
                } else {
                    val outDir = reactContext.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                        ?: reactContext.filesDir
                    val file = File(outDir, fileName)
                    file.writeText(jsonContent, Charsets.UTF_8)
                    promise.resolve(file.absolutePath)
                }
            } catch (e: Exception) {
                promise.reject("EXPORT_ERROR", e.message, e)
            }
        }
    }
}
