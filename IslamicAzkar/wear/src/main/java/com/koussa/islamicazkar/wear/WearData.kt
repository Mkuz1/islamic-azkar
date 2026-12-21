package com.koussa.islamicazkar.wear

import android.content.ComponentName
import android.content.Context
import android.icu.util.IslamicCalendar
import androidx.wear.tiles.TileService
import androidx.wear.watchface.complications.datasource.ComplicationDataSourceUpdateRequester
import com.koussa.islamicazkar.data.AzkarRepository
import com.koussa.islamicazkar.data.Lang
import com.koussa.islamicazkar.data.Prayers
import com.koussa.islamicazkar.data.Reading
import com.koussa.islamicazkar.data.Settings
import com.koussa.islamicazkar.data.Zikr
import com.koussa.islamicazkar.i18n.more
import com.koussa.islamicazkar.i18n.num
import com.koussa.islamicazkar.i18n.strings
import java.util.Calendar
import java.util.TimeZone

/** Texts only the watch needs; everything else comes from the phone app's Strings and More. */
class WearTexts(
    val allAzkar: String,
    val settingsPlace: String,
    val inTime: (h: Int, m: Int) -> String,
    val swipeHint: String,
    val doneToday: String,
    val dedication: String,
    val version: String,
)

private val WEAR_AR = WearTexts(
    allAzkar = "كل الأذكار",
    settingsPlace = "المدينة",
    inTime = { h, m -> "بعد " + (if (h > 0) "${Lang.AR.num(h)} س " else "") + "${Lang.AR.num(m)} د" },
    swipeHint = "اضغط للعدّ",
    doneToday = "تمّت اليوم",
    dedication = "صدقة جارية عن محمد الكوسا وديمة غنوم وعائلاتهم",
    version = "الإصدار",
)
private val WEAR_EN = WearTexts(
    allAzkar = "All azkar",
    settingsPlace = "City",
    inTime = { h, m -> "in " + (if (h > 0) "${h} h " else "") + "$m min" },
    swipeHint = "Tap to count",
    doneToday = "Done today",
    dedication = "صدقة جارية عن محمد الكوسا وديمة غنوم وعائلاتهم",
    version = "Version",
)
private val WEAR_FR = WearTexts(
    allAzkar = "Tous les adhkar",
    settingsPlace = "Ville",
    inTime = { h, m -> "dans " + (if (h > 0) "${h} h " else "") + "$m min" },
    swipeHint = "Touchez pour compter",
    doneToday = "Fait aujourd’hui",
    dedication = "صدقة جارية عن محمد الكوسا وديمة غنوم وعائلاتهم",
    version = "Version",
)

fun wear(lang: Lang): WearTexts = when (lang) { Lang.AR -> WEAR_AR; Lang.EN -> WEAR_EN; Lang.FR -> WEAR_FR }

/** The Hijri (Umm al-Qura) date, with the same day offset setting as the phone app. */
object HijriText {
    private val AR = listOf("مُحَرَّم", "صَفَر", "رَبِيع الأوَّل", "رَبِيع الآخِر", "جُمادَى الأُولى", "جُمادَى الآخِرة", "رَجَب", "شَعْبان", "رَمَضان", "شَوَّال", "ذُو القَعْدة", "ذُو الحِجَّة")
    private val EN = listOf("Muharram", "Safar", "Rabiʿ al-Awwal", "Rabiʿ al-Akhir", "Jumada al-Ula", "Jumada al-Akhira", "Rajab", "Shaʿban", "Ramadan", "Shawwal", "Dhu al-Qaʿda", "Dhu al-Hijja")
    private val FR = listOf("Mouharram", "Safar", "Rabiʿ al-Awwal", "Rabiʿ ath-Thani", "Joumada al-Oula", "Joumada ath-Thania", "Rajab", "Chaʿbane", "Ramadan", "Chawwal", "Dhou al-Qiʿda", "Dhou al-Hijja")

    fun today(ctx: Context, lang: Lang, millis: Long = System.currentTimeMillis()): String {
        val offset = Settings.prefs(ctx).getInt(Settings.K_HIJRI_OFFSET, 0)
        val c = IslamicCalendar().apply {
            calculationType = IslamicCalendar.CalculationType.ISLAMIC_UMALQURA
            timeInMillis = millis + offset * 86_400_000L
        }
        val d = c.get(IslamicCalendar.DAY_OF_MONTH); val m = c.get(IslamicCalendar.MONTH); val y = c.get(IslamicCalendar.YEAR)
        return when (lang) {
            Lang.AR -> "${lang.num(d)} ${AR[m]} ${lang.num(y)} هـ"
            Lang.EN -> "$d ${EN[m]} $y AH"
            Lang.FR -> "$d ${FR[m]} $y H"
        }
    }
}

/** Shared helpers for the watch screens, tile and complication. */
object WearRepo {
    fun items(ctx: Context, r: Reading): List<Zikr> {
        val d = AzkarRepository.get(ctx)
        return when (r) {
            Reading.Morning -> d.morning
            Reading.Evening -> d.evening
            is Reading.OfChapter -> d.chapterById[r.id]?.items.orEmpty()
        }
    }

    fun title(ctx: Context, r: Reading, lang: Lang): String {
        val s = strings(lang)
        return when (r) {
            Reading.Morning -> s.morningAzkar
            Reading.Evening -> s.eveningAzkar
            is Reading.OfChapter -> AzkarRepository.get(ctx).chapterById[r.id]?.title(lang).orEmpty()
        }
    }

    private fun today() = (System.currentTimeMillis() + TimeZone.getDefault().getOffset(System.currentTimeMillis())) / 86_400_000L

    /** True when [key] ("morning" / "evening") was completed today (same record as the phone's streaks). */
    fun doneToday(ctx: Context, key: String): Boolean =
        Settings.prefs(ctx).getLong("streak_day_$key", Long.MIN_VALUE) == today()

    /** Morning azkar from Fajr until noon, evening azkar from Asr until Isha, like the Apple Watch app. */
    fun dueReading(ctx: Context, now: Long = System.currentTimeMillis()): Reading? {
        val place = Prayers.place(ctx) ?: return null
        val t = Prayers.times(ctx, place, now)
        val hour = Calendar.getInstance(TimeZone.getTimeZone(place.tz)).apply { timeInMillis = now }.get(Calendar.HOUR_OF_DAY)
        if (now >= t[Prayers.FAJR] && hour < 12) return Reading.Morning
        if (now >= t[3] && now < t[Prayers.ISHA]) return Reading.Evening
        return null
    }

    /** "15:32" in the place's time zone, with Arabic digits in Arabic. */
    fun clock(lang: Lang, millis: Long, tz: String): String {
        val c = Calendar.getInstance(TimeZone.getTimeZone(tz)).apply { timeInMillis = millis }
        val h = c.get(Calendar.HOUR_OF_DAY); val m = c.get(Calendar.MINUTE)
        val zero = if (lang == Lang.AR) "٠" else "0"
        return lang.num(h).padStart(2, zero[0]) + ":" + lang.num(m).padStart(2, zero[0])
    }

    fun prayerName(lang: Lang, i: Int) = more(lang).prayers[i]

    /** Asks the tile and complication to redraw after the place, method or language changed. */
    fun refreshSurfaces(ctx: Context) {
        runCatching { TileService.getUpdater(ctx).requestUpdate(PrayerTileService::class.java) }
        runCatching {
            ComplicationDataSourceUpdateRequester.create(ctx, ComponentName(ctx, NextPrayerComplicationService::class.java)).requestUpdateAll()
        }
    }
}
