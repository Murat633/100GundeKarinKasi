package com.karinkasi100.notifications

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.RingtoneManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.karinkasi100.MainActivity
import com.karinkasi100.R
import com.karinkasi100.receivers.WorkoutReminderReceiver
import java.util.Calendar

object NotificationHelper {

    private const val PREFS_NAME = "karinkasi_notif_prefs"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_HOUR = "hour"
    private const val KEY_MINUTE = "minute"
    private const val KEY_DAYS_MASK = "days_mask"
    private const val KEY_SOUND = "sound_key"
    private const val KEY_REST_DAY_ENABLED = "rest_day_enabled"
    private const val KEY_IS_REST_TODAY = "is_rest_today"

    private const val ALARM_REQUEST_CODE = 1001
    private const val NOTIFICATION_ID = 2001

    private val WORKOUT_MESSAGES = listOf(
        "Bugün kendin için 10 dakika ayırmaya ne dersin?",
        "Yeni bir gün, yeni bir hedef. Antrenmanını tamamlamayı unutma!",
        "Bugünkü antrenmanın seni bekliyor.",
        "Her gün biraz daha güçlü. Hadi bugünkü core seansına!"
    )

    private val REST_DAY_MESSAGES = listOf(
        "Bugün aktif toparlanma günü! Hafif esneme ve nefes seni bekliyor.",
        "Kasların dinlenirken güçlenir. Bugünkü mobilite akışını unutma!"
    )

    fun saveAndSchedule(
        context: Context,
        hour: Int,
        minute: Int,
        daysMask: Int,
        soundKey: String,
        restDayEnabled: Boolean,
        isRestDayToday: Boolean,
        enabled: Boolean
    ) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit().apply {
            putBoolean(KEY_ENABLED, enabled)
            putInt(KEY_HOUR, hour)
            putInt(KEY_MINUTE, minute)
            putInt(KEY_DAYS_MASK, daysMask)
            putString(KEY_SOUND, soundKey)
            putBoolean(KEY_REST_DAY_ENABLED, restDayEnabled)
            putBoolean(KEY_IS_REST_TODAY, isRestDayToday)
            apply()
        }

        if (enabled) {
            scheduleNextAlarm(context, hour, minute)
        } else {
            cancelAll(context)
        }
    }

    fun rescheduleFromPrefs(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val enabled = prefs.getBoolean(KEY_ENABLED, false)
        if (!enabled) return
        val hour = prefs.getInt(KEY_HOUR, 19)
        val minute = prefs.getInt(KEY_MINUTE, 0)
        scheduleNextAlarm(context, hour, minute)
    }

    fun scheduleNextAlarm(context: Context, hour: Int, minute: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, WorkoutReminderReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            ALARM_REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis()) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }

        // Uses setAndAllowWhileIdle: battery-friendly and requires zero exact-alarm permission
        alarmManager.setAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            cal.timeInMillis,
            pendingIntent
        )
    }

    fun cancelAll(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, WorkoutReminderReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            ALARM_REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        alarmManager.cancel(pendingIntent)
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_ENABLED, false)
            .apply()
    }

    fun showReminderIfEligible(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(KEY_ENABLED, false)) return

        val daysMask = prefs.getInt(KEY_DAYS_MASK, 127)
        val cal = Calendar.getInstance()
        val calDay = cal.get(Calendar.DAY_OF_WEEK)
        // Map Calendar.MONDAY(2)..SUNDAY(1) -> bit 0..6
        val bitIndex = when (calDay) {
            Calendar.MONDAY -> 0
            Calendar.TUESDAY -> 1
            Calendar.WEDNESDAY -> 2
            Calendar.THURSDAY -> 3
            Calendar.FRIDAY -> 4
            Calendar.SATURDAY -> 5
            else -> 6
        }
        if ((daysMask and (1 shl bitIndex)) == 0) {
            return
        }

        val isRestToday = prefs.getBoolean(KEY_IS_REST_TODAY, false)
        val restDayEnabled = prefs.getBoolean(KEY_REST_DAY_ENABLED, true)
        if (isRestToday && !restDayEnabled) {
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return
        }

        val soundKey = prefs.getString(KEY_SOUND, "default") ?: "default"
        val channelId = ensureChannel(context, soundKey)

        val messagePool = if (isRestToday) REST_DAY_MESSAGES else WORKOUT_MESSAGES
        val dayOfYear = cal.get(Calendar.DAY_OF_YEAR)
        val bodyText = messagePool[dayOfYear % messagePool.size]
        val titleText = if (isRestToday) "Toparlanma Günü" else "100 Günde Karın Kası"

        val launchIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("open_screen", "today_workout")
        }
        val contentIntent = PendingIntent.getActivity(
            context,
            2002,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(titleText)
            .setContentText(bodyText)
            .setStyle(NotificationCompat.BigTextStyle().bigText(bodyText))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(contentIntent)

        if (soundKey == "silent") {
            builder.setSilent(true)
        }

        NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, builder.build())
    }

    private fun ensureChannel(context: Context, soundKey: String): String {
        val channelId = "karinkasi_daily_$soundKey"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (manager.getNotificationChannel(channelId) == null) {
                val channel = NotificationChannel(
                    channelId,
                    "Günlük Antrenman Hatırlatıcısı",
                    if (soundKey == "silent") NotificationManager.IMPORTANCE_LOW else NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "100 Günde Karın Kası çevrimdışı günlük hatırlatma bildirimleri"
                    if (soundKey == "silent") {
                        setSound(null, null)
                    } else {
                        val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                        setSound(soundUri, null)
                    }
                }
                manager.createNotificationChannel(channel)
            }
        }
        return channelId
    }
}
