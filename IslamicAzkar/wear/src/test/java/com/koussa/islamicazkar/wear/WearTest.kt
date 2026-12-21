package com.koussa.islamicazkar.wear

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Path
import android.view.View
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.wear.compose.navigation.rememberSwipeDismissableNavController
import androidx.test.core.app.ApplicationProvider
import androidx.wear.protolayout.DeviceParametersBuilders
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.renderer.TileRenderer
import androidx.wear.tiles.testing.TestTileClient
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import com.github.takahirom.roborazzi.captureRoboImage
import com.koussa.islamicazkar.data.AzkarRepository
import com.koussa.islamicazkar.data.Cities
import com.koussa.islamicazkar.data.Lang
import com.koussa.islamicazkar.data.Prayers
import com.koussa.islamicazkar.data.Settings
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.util.concurrent.TimeUnit

/** Watch screens rendered on a round 227 dp screen to build/shots/, plus checks of the tile and complication data. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w227dp-h227dp-small-notlong-round-watch-xhdpi-keyshidden-nonav")
class WearTest {
    @get:Rule val rule = createAndroidComposeRule<ComponentActivity>()

    private val ctx get() = ApplicationProvider.getApplicationContext<Context>()
    private val out = File("build/shots").apply { mkdirs() }
    private val dubai = Cities.all.first { it.name == "Dubai" }

    @Before fun setUp() {
        val s = Settings.get(ctx)
        s.updatePlace(dubai)
        s.updateMethod(com.koussa.islamicazkar.data.CalcMethod.DUBAI.ordinal)
        // Settings is a process-wide singleton; Robolectric gives each test a fresh app, so write this one's prefs too.
        dubai.write(Settings.prefs(ctx).edit()).putInt(Settings.K_METHOD, s.method).commit()
    }

    private fun shot(name: String, lang: Lang, content: @Composable () -> Unit) {
        Settings.get(ctx).updateLang(lang)
        rule.setContent {
            WearTheme {
                // Round mask, as on the watch.
                Box(Modifier.fillMaxSize().clip(CircleShape).background(Color.Black)) { content() }
            }
        }
        rule.waitForIdle()
        rule.onRoot().captureRoboImage(File(out, "$name.png").path)
    }

    @Test fun data() {
        val d = AzkarRepository.get(ctx)
        assertTrue(d.morning.isNotEmpty() && d.evening.isNotEmpty() && d.chapters.size > 100)
        val (i, at) = Prayers.next(ctx, dubai)
        assertTrue(i != Prayers.SUNRISE && at > System.currentTimeMillis())
        val slots = upcoming(ctx, dubai, System.currentTimeMillis())
        assertEquals(6, slots.size)
        // Each slot starts where the previous one ends, and the five daily prayers all appear.
        slots.zipWithNext().forEach { (a, b) -> assertEquals(a.at, b.from) }
        assertEquals(setOf(0, 2, 3, 4, 5), slots.take(5).map { it.index }.toSet())
    }

    @Test fun homeEn() = shot("wear-home-en", Lang.EN) { HomeScreen(rememberSwipeDismissableNavController()) }
    @Test fun homeAr() = shot("wear-home-ar", Lang.AR) { HomeScreen(rememberSwipeDismissableNavController()) }
    @Test fun homeFr() = shot("wear-home-fr", Lang.FR) { HomeScreen(rememberSwipeDismissableNavController()) }
    @Test fun morningAr() = shot("wear-morning-ar", Lang.AR) { ReaderScreen("morning") {} }
    @Test fun eveningEn() = shot("wear-evening-en", Lang.EN) { ReaderScreen("evening") {} }
    @Test fun tasbihAr() = shot("wear-tasbih-ar", Lang.AR) { TasbihScreen() }
    @Test fun tasbihEn() = shot("wear-tasbih-en", Lang.EN) { TasbihScreen() }
    @Test fun timesEn() = shot("wear-times-en", Lang.EN) { TimesScreen(rememberSwipeDismissableNavController()) }
    @Test fun timesAr() = shot("wear-times-ar", Lang.AR) { TimesScreen(rememberSwipeDismissableNavController()) }
    @Test fun categoriesFr() = shot("wear-categories-fr", Lang.FR) { CategoriesScreen(rememberSwipeDismissableNavController()) }
    @Test fun chaptersAr() = shot("wear-chapters-ar", Lang.AR) { ChaptersScreen(rememberSwipeDismissableNavController(), "travel") }
    @Test fun settingsEn() = shot("wear-settings-en", Lang.EN) { SettingsScreen(rememberSwipeDismissableNavController()) }
    @Test fun placeEn() = shot("wear-place-en", Lang.EN) { PlaceScreen {} }

    /** Play Store Wear OS screenshots: square, no round mask (Play adds it), 454 x 454 px. */
    private fun storeShots(lang: Lang) {
        Settings.get(ctx).updateLang(lang)
        Settings.get(ctx).setTasbih(count = 12, target = 33, phrase = 0)
        val screen = androidx.compose.runtime.mutableIntStateOf(0)
        rule.setContent {
            WearTheme {
                Box(Modifier.fillMaxSize().background(Color.Black)) {
                    when (screen.intValue) {
                        0 -> HomeScreen(rememberSwipeDismissableNavController())
                        1 -> ReaderScreen("morning") {}
                        2 -> TasbihScreen()
                        else -> TimesScreen(rememberSwipeDismissableNavController())
                    }
                }
            }
        }
        val dir = File("build/store/${lang.code}").apply { mkdirs() }
        for (i in 0..3) {
            screen.intValue = i
            rule.waitForIdle()
            rule.onRoot().captureRoboImage(File(dir, "wear_${i + 1}.png").path)
        }
    }

    @Test fun storeEn() = storeShots(Lang.EN)
    @Test fun storeAr() = storeShots(Lang.AR)
    @Test fun storeFr() = storeShots(Lang.FR)

    @Test fun tasbihCounts() {
        val s = Settings.get(ctx)
        s.setTasbih(count = 0, target = 33, phrase = 0)
        val before = s.tasbihTotal
        shot("wear-tasbih-tapped", Lang.EN) { TasbihScreen() }
        repeat(3) { rule.onRoot().performClick() }
        rule.waitForIdle()
        assertEquals(3, s.tasbihCount)
        assertEquals(before + 3, s.tasbihTotal)
    }

    @Test fun readerCountsToTheEnd() {
        // Chapter 141 is the 99 Names; use a short chapter instead: the first chapter with one dhikr said once.
        val ch = AzkarRepository.get(ctx).chapters.first { c -> c.items.size == 2 && c.items.all { it.repeat == 1 } }
        var done = false
        shot("wear-reader-short", Lang.FR) { ReaderScreen("c${ch.id}") { done = true } }
        rule.onNodeWithText(com.koussa.islamicazkar.i18n.strings(Lang.FR).completed).performClick()
        rule.onNodeWithText(com.koussa.islamicazkar.i18n.strings(Lang.FR).completed).performClick()
        rule.waitForIdle()
        rule.onRoot().captureRoboImage(File(out, "wear-reader-done.png").path)
        rule.onNodeWithText(com.koussa.islamicazkar.i18n.strings(Lang.FR).alhamdulillah).performClick()
        assertTrue(done)
    }

    @Test fun complication() = runBlocking {
        Settings.get(ctx).updateLang(Lang.EN)
        val service = Robolectric.buildService(NextPrayerComplicationService::class.java).create().get()
        val timeline = service.onComplicationRequest(ComplicationRequest(1, ComplicationType.SHORT_TEXT, false))!!
        val first = timeline.defaultComplicationData as ShortTextComplicationData
        val next = Prayers.next(ctx, dubai)
        assertEquals(WearRepo.clock(Lang.EN, next.second, dubai.tz), first.text.getTextAt(ctx.resources, java.time.Instant.now()).toString())
        assertEquals(5, timeline.timelineEntries.size)
    }

    private val device = DeviceParametersBuilders.DeviceParameters.Builder()
        .setScreenWidthDp(227).setScreenHeightDp(227).setScreenDensity(2f)
        .setScreenShape(DeviceParametersBuilders.SCREEN_SHAPE_ROUND)
        .setDevicePlatform(DeviceParametersBuilders.DEVICE_PLATFORM_WEAR_OS)
        .build()

    private fun tile(name: String, lang: Lang) {
        Settings.get(ctx).updateLang(lang)
        val client = TestTileClient(PrayerTileService(), MainScope(), Dispatchers.Main.immediate)
        val future = client.requestTile(RequestBuilders.TileRequest.Builder().setDeviceConfiguration(device).build())
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle()
        val tile = future.get(5, TimeUnit.SECONDS)
        val entries = tile.tileTimeline!!.timelineEntries
        assertEquals(6, entries.size)
        // Draw the first entry as a watch would, for review.
        val activity = Robolectric.buildActivity(ComponentActivity::class.java).setup().get()
        val parent = FrameLayout(activity)
        activity.setContentView(parent)
        val renderer = TileRenderer(activity, { it.run() }, {})
        val res = androidx.wear.protolayout.ResourceBuilders.Resources.Builder().setVersion("1").build()
        val view = renderer.inflateAsync(entries.first().layout!!, res, parent)
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle()
        view.get(5, TimeUnit.SECONDS)
        val px = (227 * activity.resources.displayMetrics.density).toInt()
        parent.measure(View.MeasureSpec.makeMeasureSpec(px, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(px, View.MeasureSpec.EXACTLY))
        parent.layout(0, 0, px, px)
        val bmp = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(android.graphics.Color.BLACK)
        canvas.clipPath(Path().apply { addCircle(px / 2f, px / 2f, px / 2f, Path.Direction.CW) })
        parent.draw(canvas)
        File(out, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    @Test fun tileEn() = tile("wear-tile-en", Lang.EN)
    @Test fun tileAr() = tile("wear-tile-ar", Lang.AR)
}
