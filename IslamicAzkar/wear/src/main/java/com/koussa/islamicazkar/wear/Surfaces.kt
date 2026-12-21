package com.koussa.islamicazkar.wear

import android.app.PendingIntent
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.wear.protolayout.ActionBuilders
import androidx.wear.protolayout.DeviceParametersBuilders.DeviceParameters
import androidx.wear.protolayout.LayoutElementBuilders
import androidx.wear.protolayout.ResourceBuilders
import androidx.wear.protolayout.TimelineBuilders
import androidx.wear.protolayout.material3.ColorScheme
import androidx.wear.protolayout.material3.Typography
import androidx.wear.protolayout.material3.materialScope
import androidx.wear.protolayout.material3.primaryLayout
import androidx.wear.protolayout.material3.text
import androidx.wear.protolayout.material3.textEdgeButton
import androidx.wear.protolayout.modifiers.clickable
import androidx.wear.protolayout.types.argb
import androidx.wear.protolayout.types.layoutString
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.TileBuilders
import androidx.wear.tiles.TileService
import androidx.wear.watchface.complications.data.ComplicationData
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.CountDownTimeReference
import androidx.wear.watchface.complications.data.LongTextComplicationData
import androidx.wear.watchface.complications.data.NoDataComplicationData
import androidx.wear.watchface.complications.data.PlainComplicationText
import androidx.wear.watchface.complications.data.RangedValueComplicationData
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.data.TimeDifferenceComplicationText
import androidx.wear.watchface.complications.data.TimeDifferenceStyle
import androidx.wear.watchface.complications.datasource.ComplicationDataTimeline
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import androidx.wear.watchface.complications.datasource.SuspendingTimelineComplicationDataSourceService
import androidx.wear.watchface.complications.datasource.TimeInterval
import androidx.wear.watchface.complications.datasource.TimelineEntry
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import com.koussa.islamicazkar.data.Place
import com.koussa.islamicazkar.data.Prayers
import com.koussa.islamicazkar.data.Reading
import com.koussa.islamicazkar.data.Settings
import com.koussa.islamicazkar.i18n.more
import com.koussa.islamicazkar.i18n.strings
import java.time.Instant

/** The next few prayers from [from]: each with the moment it becomes "next" and the previous prayer's time. */
internal data class Slot(val from: Long, val index: Int, val at: Long, val previousAt: Long)

internal fun upcoming(ctx: Context, place: Place, from: Long, count: Int = 6): List<Slot> {
    val out = ArrayList<Slot>(count)
    var cursor = from
    var previousAt = Prayers.previous(ctx, place, from).second
    repeat(count) {
        val (i, at) = Prayers.next(ctx, place, cursor)
        out += Slot(cursor, i, at, previousAt)
        previousAt = at
        cursor = at
    }
    return out
}

private fun openIntent(ctx: Context, open: String?): PendingIntent {
    val i = Intent(ctx, WearActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
    if (open != null) i.putExtra(WearActivity.EXTRA_OPEN, open)
    return PendingIntent.getActivity(ctx, open.hashCode(), i, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
}

// MARK: Tile: the next prayer, its time, and a button for the azkar of the moment (or the tasbih)

class PrayerTileService : TileService() {
    private val tileColors = ColorScheme(
        primary = 0xFF5DC79C.toInt().argb,
        onPrimary = 0xFF062118.toInt().argb,
        primaryContainer = 0xFF0B3D31.toInt().argb,
        onPrimaryContainer = 0xFFE4F5EC.toInt().argb,
        secondary = 0xFFD6B36A.toInt().argb,
        onSurface = 0xFFF2F5F3.toInt().argb,
        onSurfaceVariant = 0xFFB5C4BC.toInt().argb,
    )

    private fun launch(open: String) = clickable(
        ActionBuilders.launchAction(
            ComponentName(this, WearActivity::class.java),
            mapOf(WearActivity.EXTRA_OPEN to ActionBuilders.stringExtra(open)),
        ),
        id = open,
    )

    private fun layout(device: DeviceParameters, slot: Slot?, place: Place?): LayoutElementBuilders.LayoutElement {
        val lang = Settings.get(this).lang
        val s = strings(lang); val m = more(lang)
        val due = slot?.let { WearRepo.dueReading(this, it.from) }?.takeIf { !WearRepo.doneToday(this, it.key()) }
        return materialScope(this, device, allowDynamicTheme = false, defaultColorScheme = tileColors) {
            primaryLayout(
                titleSlot = { text((if (place == null) m.prayerTimes else m.nextPrayer).layoutString) },
                mainSlot = {
                    if (slot == null || place == null) {
                        text(m.useMyLocation.layoutString, typography = Typography.BODY_MEDIUM, maxLines = 3)
                    } else {
                        LayoutElementBuilders.Column.Builder()
                            .setHorizontalAlignment(LayoutElementBuilders.HORIZONTAL_ALIGN_CENTER)
                            .addContent(text(m.prayers[slot.index].layoutString, typography = Typography.DISPLAY_SMALL, color = colorScheme.secondary, scalable = true))
                            .addContent(text(WearRepo.clock(lang, slot.at, place.tz).layoutString, typography = Typography.TITLE_LARGE))
                            .addContent(text(place.label(lang).layoutString, typography = Typography.LABEL_SMALL, color = colorScheme.onSurfaceVariant))
                            .build()
                    }
                },
                bottomSlot = {
                    when {
                        place == null -> textEdgeButton(onClick = launch("times")) { text(s.begin.layoutString, scalable = true) }
                        due == Reading.Morning -> textEdgeButton(onClick = launch("morning")) { text(s.morningAzkar.layoutString, scalable = true) }
                        due == Reading.Evening -> textEdgeButton(onClick = launch("evening")) { text(s.eveningAzkar.layoutString, scalable = true) }
                        else -> textEdgeButton(onClick = launch("tasbih")) { text(s.tasbih.layoutString, scalable = true) }
                    }
                },
                onClick = launch("times"),
            )
        }
    }

    override fun onTileRequest(requestParams: RequestBuilders.TileRequest): ListenableFuture<TileBuilders.Tile> {
        val device = requestParams.deviceConfiguration
        val place = Prayers.place(this)
        val timeline = TimelineBuilders.Timeline.Builder()
        if (place == null) {
            timeline.addTimelineEntry(TimelineBuilders.TimelineEntry.Builder().setLayout(
                LayoutElementBuilders.Layout.Builder().setRoot(layout(device, null, null)).build()).build())
        } else {
            // One entry per prayer, each shown until its time, so the tile is right without waking the app.
            upcoming(this, place, System.currentTimeMillis()).forEach { slot ->
                timeline.addTimelineEntry(
                    TimelineBuilders.TimelineEntry.Builder()
                        .setValidity(TimelineBuilders.TimeInterval.Builder().setStartMillis(slot.from).setEndMillis(slot.at).build())
                        .setLayout(LayoutElementBuilders.Layout.Builder().setRoot(layout(device, slot, place)).build())
                        .build(),
                )
            }
        }
        return Futures.immediateFuture(
            TileBuilders.Tile.Builder()
                .setResourcesVersion(RES_VERSION)
                .setTileTimeline(timeline.build())
                .setFreshnessIntervalMillis(3 * 3_600_000L)
                .build(),
        )
    }

    override fun onTileResourcesRequest(requestParams: RequestBuilders.ResourcesRequest): ListenableFuture<ResourceBuilders.Resources> =
        Futures.immediateFuture(ResourceBuilders.Resources.Builder().setVersion(RES_VERSION).build())

    private companion object { const val RES_VERSION = "1" }
}

// MARK: Complication: the next prayer for any watch face (short, long and ring styles)

class NextPrayerComplicationService : SuspendingTimelineComplicationDataSourceService() {

    private fun data(type: ComplicationType, slot: Slot, place: Place?): ComplicationData {
        val lang = Settings.get(this).lang
        val name = WearRepo.prayerName(lang, slot.index)
        val clock = WearRepo.clock(lang, slot.at, place?.tz ?: java.util.TimeZone.getDefault().id)
        val description = PlainComplicationText.Builder("${more(lang).nextPrayer}: $name $clock").build()
        val countdown = TimeDifferenceComplicationText.Builder(TimeDifferenceStyle.SHORT_DUAL_UNIT, CountDownTimeReference(Instant.ofEpochMilli(slot.at))).build()
        val tap = openIntent(this, "times")
        return when (type) {
            ComplicationType.LONG_TEXT -> LongTextComplicationData.Builder(PlainComplicationText.Builder("$name $clock").build(), description)
                .setTitle(countdown).setTapAction(tap).build()
            ComplicationType.RANGED_VALUE -> {
                val span = (slot.at - slot.previousAt).coerceAtLeast(1).toFloat()
                val done = (System.currentTimeMillis() - slot.previousAt).coerceIn(0, span.toLong()).toFloat()
                RangedValueComplicationData.Builder(done, 0f, span, description)
                    .setText(PlainComplicationText.Builder(clock).build())
                    .setTitle(PlainComplicationText.Builder(name).build()).setTapAction(tap).build()
            }
            else -> ShortTextComplicationData.Builder(PlainComplicationText.Builder(clock).build(), description)
                .setTitle(PlainComplicationText.Builder(name).build()).setTapAction(tap).build()
        }
    }

    override fun getPreviewData(type: ComplicationType): ComplicationData? {
        val now = System.currentTimeMillis()
        return data(type, Slot(now, 3, now + 95 * 60_000L, now - 120 * 60_000L), null)
    }

    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationDataTimeline? {
        val place = Prayers.place(this)
            ?: return ComplicationDataTimeline(NoDataComplicationData(), emptyList())
        val slots = upcoming(this, place, System.currentTimeMillis())
        val type = request.complicationType
        return ComplicationDataTimeline(
            data(type, slots.first(), place),
            slots.drop(1).map { TimelineEntry(TimeInterval(Instant.ofEpochMilli(it.from), Instant.ofEpochMilli(it.at)), data(type, it, place)) },
        )
    }
}
