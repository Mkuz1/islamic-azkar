package com.koussa.islamicazkar.wear

import android.content.Context
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.navigation.NavHostController
import androidx.wear.compose.material3.AppScaffold
import androidx.wear.compose.material3.ColorScheme
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.navigation.SwipeDismissableNavHost
import androidx.wear.compose.navigation.composable
import androidx.wear.compose.navigation.rememberSwipeDismissableNavController
import com.koussa.islamicazkar.R
import com.koussa.islamicazkar.data.Settings

/** Islamic Azkar on Wear OS: next prayer, morning and evening azkar, every chapter of the book, and a tasbih. */
class WearActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val open = intent?.getStringExtra(EXTRA_OPEN)
        setContent { WearRoot(start = open) }
    }

    companion object {
        /** Set by the tile and complication: "tasbih", "morning", "evening" or "times". */
        const val EXTRA_OPEN = "open"
    }
}

object Brand {
    val emerald = Color(0xFF0C8A69)
    val emeraldBright = Color(0xFF5DC79C)
    val emeraldDeep = Color(0xFF0B3D31)
    val night = Color(0xFF0A1C15)
    val gold = Color(0xFFD6B36A)
    val goldLight = Color(0xFFF1DBA3)
}

val Amiri = FontFamily(Font(R.font.amiri_regular), Font(R.font.amiri_bold, FontWeight.Bold))

private val WearColors = ColorScheme(
    primary = Brand.emeraldBright,
    primaryDim = Brand.emerald,
    primaryContainer = Brand.emeraldDeep,
    onPrimary = Color(0xFF062118),
    onPrimaryContainer = Color(0xFFE4F5EC),
    secondary = Brand.gold,
    secondaryContainer = Color(0xFF3A2F17),
    onSecondary = Color(0xFF231A05),
    onSecondaryContainer = Brand.goldLight,
    tertiary = Brand.goldLight,
    surfaceContainerLow = Color(0xFF0E1A15),
    surfaceContainer = Color(0xFF15261F),
    surfaceContainerHigh = Color(0xFF1C3229),
    onSurface = Color(0xFFF2F5F3),
    onSurfaceVariant = Color(0xFFB5C4BC),
    background = Color.Black,
    onBackground = Color(0xFFF2F5F3),
)

@Composable
fun WearTheme(content: @Composable () -> Unit) {
    val settings = Settings.get(LocalContext.current)
    MaterialTheme(colorScheme = WearColors) {
        CompositionLocalProvider(
            LocalLayoutDirection provides if (settings.lang.isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr,
            content = content,
        )
    }
}

object Routes {
    const val HOME = "home"
    const val READER = "reader/{key}"
    const val CATEGORIES = "categories"
    const val CHAPTERS = "chapters/{cat}"
    const val TASBIH = "tasbih"
    const val TIMES = "times"
    const val SETTINGS = "settings"
    const val PLACE = "place"
    const val METHOD = "method"

    fun reader(key: String) = "reader/$key"
    fun chapters(cat: String) = "chapters/$cat"
}

@Composable
fun WearRoot(start: String? = null, nav: NavHostController = rememberSwipeDismissableNavController()) {
    WearTheme {
        AppScaffold {
            SwipeDismissableNavHost(navController = nav, startDestination = Routes.HOME) {
                composable(Routes.HOME) { HomeScreen(nav) }
                composable(Routes.READER) { e -> ReaderScreen(e.arguments?.getString("key").orEmpty(), onDone = { nav.popBackStack() }) }
                composable(Routes.CATEGORIES) { CategoriesScreen(nav) }
                composable(Routes.CHAPTERS) { e -> ChaptersScreen(nav, e.arguments?.getString("cat").orEmpty()) }
                composable(Routes.TASBIH) { TasbihScreen() }
                composable(Routes.TIMES) { TimesScreen(nav) }
                composable(Routes.SETTINGS) { SettingsScreen(nav) }
                composable(Routes.PLACE) { PlaceScreen(onDone = { nav.popBackStack() }) }
                composable(Routes.METHOD) { MethodScreen(onDone = { nav.popBackStack() }) }
            }
        }
    }
    // A tile or complication tap opens the matching screen above the home list, so back returns home.
    androidx.compose.runtime.LaunchedEffect(start) {
        when (start) {
            "tasbih" -> nav.navigate(Routes.TASBIH)
            "times" -> nav.navigate(Routes.TIMES)
            "morning", "evening" -> nav.navigate(Routes.reader(start))
        }
    }
}

/** Short tick for each count, a longer pulse when a dhikr or round is complete. */
object Haptics {
    private fun vibrator(ctx: Context): Vibrator? =
        ctx.getSystemService(VibratorManager::class.java)?.defaultVibrator

    fun tick(ctx: Context) {
        if (!Settings.get(ctx).haptics) return
        vibrator(ctx)?.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK))
    }

    fun done(ctx: Context) {
        if (!Settings.get(ctx).haptics) return
        vibrator(ctx)?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 60, 80, 120), -1))
    }
}
