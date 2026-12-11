package com.karinkasi100.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.karinkasi100.notifications.NotificationHelper

class WorkoutReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        NotificationHelper.showReminderIfEligible(context)
        NotificationHelper.rescheduleFromPrefs(context)
    }
}
