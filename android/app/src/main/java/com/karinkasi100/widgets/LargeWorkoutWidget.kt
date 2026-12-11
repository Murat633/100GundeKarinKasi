package com.karinkasi100.widgets

import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.Button
import androidx.glance.ButtonDefaults
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.LinearProgressIndicator
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.karinkasi100.MainActivity

class LargeWorkoutWidget : GlanceAppWidget() {

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val data = WidgetDataRepository.loadSummary(context)
        provideContent {
            LargeWidgetContent(context, data)
        }
    }

    @Composable
    private fun LargeWidgetContent(context: Context, data: WidgetSummaryData) {
        val openHomeIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val startWorkoutIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("open_screen", "today_workout")
        }

        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .background(ColorProvider(Color(0xFF0D1713)))
                .cornerRadius(22.dp)
                .padding(14.dp)
                .clickable(actionStartActivity(openHomeIntent))
        ) {
            Row(
                modifier = GlanceModifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "GÜN ${data.currentDay} / ${data.totalDays} • %${data.completionPercent}",
                    style = TextStyle(
                        color = ColorProvider(Color(0xFFB9F35A)),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    ),
                    modifier = GlanceModifier.defaultWeight()
                )
                Text(
                    text = "~${data.todayDurationMin} dk",
                    style = TextStyle(
                        color = ColorProvider(Color(0xFFFF855E)),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                )
            }

            Spacer(modifier = GlanceModifier.height(4.dp))

            Text(
                text = data.todayTitle,
                style = TextStyle(
                    color = ColorProvider(Color(0xFFF4F7F2)),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold
                ),
                maxLines = 1
            )

            Spacer(modifier = GlanceModifier.height(6.dp))

            LinearProgressIndicator(
                progress = (data.completionPercent.coerceIn(0, 100) / 100f),
                modifier = GlanceModifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .cornerRadius(3.dp),
                color = ColorProvider(Color(0xFFB9F35A)),
                backgroundColor = ColorProvider(Color(0xFF24352D))
            )

            Spacer(modifier = GlanceModifier.height(8.dp))

            val exercisesPreview = data.todayExercises.take(3).joinToString(" • ")
            Text(
                text = "Hareketler: $exercisesPreview",
                style = TextStyle(
                    color = ColorProvider(Color(0xFFA8B5AD)),
                    fontSize = 12.sp
                ),
                maxLines = 2
            )

            Spacer(modifier = GlanceModifier.defaultWeight())

            Button(
                text = if (data.isTodayCompleted) "Tekrar Başlat" else "Antrenmanı Başlat",
                onClick = actionStartActivity(startWorkoutIntent),
                modifier = GlanceModifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(
                    backgroundColor = ColorProvider(Color(0xFFB9F35A)),
                    contentColor = ColorProvider(Color(0xFF17231D))
                )
            )
        }
    }
}
