package io.github.osman667529.twa

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** ويدجت الصلاة القادمة. بيقرا المواقيت اللي التطبيق بيحفظها (widget_events) في Preferences. */
class NextPrayerWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        var nextAt = 0L
        var name = "--"
        var time = "--:--"
        try {
            val raw = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE)
                .getString("widget_events", null)
            if (raw != null) {
                val ev = JSONObject(raw).getJSONArray("ev")
                val now = System.currentTimeMillis()
                for (i in 0 until ev.length()) {
                    val e = ev.getJSONObject(i)
                    val at = e.getLong("at")
                    if (at > now) {
                        nextAt = at
                        name = e.getString("n")
                        time = SimpleDateFormat("h:mm a", Locale.getDefault()).format(Date(at))
                        break
                    }
                }
            }
        } catch (_: Exception) {}

        for (id in ids) {
            val v = RemoteViews(context.packageName, R.layout.widget_next_prayer)
            v.setTextViewText(R.id.w_name, name)
            v.setTextViewText(R.id.w_time, time)
            val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (open != null) {
                val pi = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
                v.setOnClickPendingIntent(R.id.widget_root, pi)
            }
            manager.updateAppWidget(id, v)
        }

        // حدّث الويدجت وقت الصلاة القادمة بالظبط
        if (nextAt > 0) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val i = Intent(context, NextPrayerWidget::class.java).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, manager.getAppWidgetIds(ComponentName(context, NextPrayerWidget::class.java)))
            val pi = PendingIntent.getBroadcast(context, 1, i, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            am.setAndAllowWhileIdle(AlarmManager.RTC, nextAt + 1000, pi)
        }
    }
}
