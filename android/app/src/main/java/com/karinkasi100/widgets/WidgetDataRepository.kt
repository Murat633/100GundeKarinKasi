package com.karinkasi100.widgets

import android.content.Context
import org.json.JSONObject

data class WidgetSummaryData(
    val currentDay: Int = 1,
    val totalDays: Int = 100,
    val completedDays: Int = 0,
    val completionPercent: Int = 0,
    val todayTitle: String = "1. Gün: İlk Adım",
    val todayDurationMin: Int = 10,
    val isRestDay: Boolean = false,
    val isTodayCompleted: Boolean = false,
    val todayExercises: List<String> = listOf("Ölü Böcek", "Diz Üstü Plank", "Crunch", "Köprü"),
    val streakDays: Int = 0
)

object WidgetDataRepository {
    private const val PREFS_NAME = "karinkasi_widget_prefs"
    private const val KEY_SUMMARY_JSON = "widget_summary_json"

    fun saveSummaryJson(context: Context, json: String) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SUMMARY_JSON, json)
            .apply()
    }

    fun loadSummary(context: Context): WidgetSummaryData {
        val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_SUMMARY_JSON, null) ?: return WidgetSummaryData()

        return try {
            val obj = JSONObject(raw)
            val arr = obj.optJSONArray("todayExercises")
            val exercises = mutableListOf<String>()
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    exercises.add(arr.optString(i))
                }
            }
            WidgetSummaryData(
                currentDay = obj.optInt("currentDay", 1),
                totalDays = obj.optInt("totalDays", 100),
                completedDays = obj.optInt("completedDays", 0),
                completionPercent = obj.optInt("completionPercent", 0),
                todayTitle = obj.optString("todayTitle", "Bugünkü Antrenman"),
                todayDurationMin = obj.optInt("todayDurationMin", 10),
                isRestDay = obj.optBoolean("isRestDay", false),
                isTodayCompleted = obj.optBoolean("isTodayCompleted", false),
                todayExercises = if (exercises.isEmpty()) listOf("Plank", "Crunch") else exercises,
                streakDays = obj.optInt("streakDays", 0)
            )
        } catch (_: Exception) {
            WidgetSummaryData()
        }
    }
}
