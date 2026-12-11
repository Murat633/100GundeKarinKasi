package com.karinkasi100.widgets

import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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

class SmallProgressWidget : GlanceAppWidget() {

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val data = WidgetDataRepository.loadSummary(context)
        provideContent {
            SmallWidgetContent(context, data)
        }
    }

    @Composable
    private fun SmallWidgetContent(context: Context, data: WidgetSummaryData) {
        val openAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }

        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .background(ColorProvider(Color(0xFF173D32)))
                .cornerRadius(20.dp)
                .padding(14.dp)
                .clickable(actionStartActivity(openAppIntent)),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "100 GÜNDE KARIN KASI",
                style = TextStyle(
                    color = ColorProvider(Color(0xFFB9F35A)),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold
                ),
                maxLines = 1
            )
            Spacer(modifier = GlanceModifier.height(6.dp))
            Text(
                text = "GÜN ${data.currentDay} / ${data.totalDays}",
                style = TextStyle(
                    color = ColorProvider(Color(0xFFF4F7F2)),
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold
                )
            )
            Spacer(modifier = GlanceModifier.height(2.dp))
            Text(
                text = "%${data.completionPercent} İLERLEME • ${data.completedDays} gün bitti",
                style = TextStyle(
                    color = ColorProvider(Color(0xFFD5E2DA)),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                ),
                maxLines = 1
            )
            Spacer(modifier = GlanceModifier.height(10.dp))
            LinearProgressIndicator(
                progress = (data.completionPercent.coerceIn(0, 100) / 100f),
                modifier = GlanceModifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .cornerRadius(4.dp),
                color = ColorProvider(Color(0xFFB9F35A)),
                backgroundColor = ColorProvider(Color(0xFF274D42))
            )
        }
    }
}
