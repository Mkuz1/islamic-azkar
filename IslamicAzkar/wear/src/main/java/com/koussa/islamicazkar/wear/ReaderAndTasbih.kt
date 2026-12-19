package com.koussa.islamicazkar.wear

import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.rotary.onRotaryScrollEvent
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.CircularProgressIndicator
import androidx.wear.compose.material3.EdgeButton
import androidx.wear.compose.material3.EdgeButtonSize
import androidx.wear.compose.material3.Icon
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.ProgressIndicatorDefaults
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import com.koussa.islamicazkar.R
import com.koussa.islamicazkar.data.Lang
import com.koussa.islamicazkar.data.Reading
import com.koussa.islamicazkar.data.Settings
import com.koussa.islamicazkar.data.TasbihPhrases
import com.koussa.islamicazkar.i18n.COMPLETION_PRAYER
import com.koussa.islamicazkar.i18n.num
import com.koussa.islamicazkar.i18n.strings
import kotlin.math.abs

private val ArabicText = TextStyle(fontFamily = Amiri, fontSize = 18.sp, lineHeight = 36.sp, textDirection = TextDirection.Rtl, textAlign = TextAlign.Center)

// MARK: Reader: one dhikr at a time, the edge button counts its repetitions

@Composable
fun ReaderScreen(key: String, onDone: () -> Unit) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val s = strings(lang)
    val reading = remember(key) { Reading.fromKey(key) } ?: return
    val items = remember(reading) { WearRepo.items(ctx, reading) }
    if (items.isEmpty()) return
    var index by rememberSaveable { mutableIntStateOf(0) }
    var left by rememberSaveable { mutableIntStateOf(items.first().repeat.coerceAtLeast(1)) }
    var streak by rememberSaveable { mutableIntStateOf(-1) }

    if (streak >= 0) {
        DoneView(reading, streak, onDone)
        return
    }

    val z = items[index]
    val state = rememberTransformingLazyColumnState()
    LaunchedEffect(index) { state.scrollToItem(0) }

    val count: () -> Unit = {
        if (left > 1) {
            left -= 1
            Haptics.tick(ctx)
        } else if (index < items.lastIndex) {
            index += 1
            left = items[index].repeat.coerceAtLeast(1)
            Haptics.done(ctx)
        } else {
            Haptics.done(ctx)
            streak = if (reading == Reading.Morning || reading == Reading.Evening) settings.recordCompletion(reading.key()) else 0
            WearRepo.refreshSurfaces(ctx)
        }
    }

    PinnedButtonScreen(
        state = state,
        button = {
            EdgeButton(onClick = count, buttonSize = EdgeButtonSize.Small) {
                Text(
                    if (left > 1) lang.num(left) else s.completed,
                    fontSize = if (left > 1) 22.sp else 16.sp, fontWeight = FontWeight.Bold,
                    fontFamily = if (lang == Lang.AR && left <= 1) Amiri else null,
                )
            }
        },
    ) { padding ->
        TransformingLazyColumn(state = state, contentPadding = padding, modifier = Modifier.fillMaxWidth()) {
            item {
                Text(
                    "${lang.num(index + 1)} / ${lang.num(items.size)}",
                    style = MaterialTheme.typography.labelSmall, color = Brand.gold, textAlign = TextAlign.Center,
                )
            }
            item {
                Text(
                    WearRepo.title(ctx, reading, lang), style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, maxLines = 2,
                    modifier = Modifier.padding(horizontal = 12.dp),
                )
            }
            item {
                Text(
                    z.ar, style = ArabicText, color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp).clickable(
                        interactionSource = remember { MutableInteractionSource() }, indication = null, onClick = count,
                    ),
                )
            }
            val meaning = z.meaning(lang)
            if (meaning.isNotBlank() && (lang == Lang.AR || settings.showMeaning)) item {
                Text(
                    meaning, fontSize = 13.sp, lineHeight = 17.sp, color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center, modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
                )
            }
            if (z.repeat > 1) item {
                Text(s.repeatTimes(z.repeat), style = MaterialTheme.typography.labelSmall, color = Brand.emeraldBright)
            }
        }
    }
}

/**
 * A scrolling screen whose edge button stays full size at the bottom. The standard edge button shrinks until the
 * list is scrolled to its end, but here it is the counter, so it must be ready to tap on every dhikr.
 */
@Composable
private fun PinnedButtonScreen(
    state: androidx.wear.compose.foundation.lazy.TransformingLazyColumnState,
    button: @Composable () -> Unit,
    content: @Composable (androidx.compose.foundation.layout.PaddingValues) -> Unit,
) {
    ScreenScaffold(scrollState = state) { padding ->
        // The list ends above the button (it never scrolls behind it), so text and button never overlap.
        Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.weight(1f).fillMaxWidth().clipToBounds()) {
                content(androidx.compose.foundation.layout.PaddingValues(top = maxOf(padding.calculateTopPadding(), 30.dp), start = 12.dp, end = 12.dp, bottom = 8.dp))
            }
            button()
        }
    }
}

@Composable
private fun DoneView(reading: Reading, streak: Int, onDone: () -> Unit) {
    val ctx = LocalContext.current
    val lang = Settings.get(ctx).lang
    val s = strings(lang)
    val state = rememberTransformingLazyColumnState()
    PinnedButtonScreen(
        state = state,
        button = { EdgeButton(onClick = onDone, buttonSize = EdgeButtonSize.Medium) { Text(s.alhamdulillah, maxLines = 2, fontSize = 14.sp, textAlign = TextAlign.Center) } },
    ) { padding ->
        TransformingLazyColumn(state = state, contentPadding = padding) {
            item { Text(s.congratsTitle, color = Brand.gold, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center, modifier = Modifier.padding(horizontal = 16.dp)) }
            item { Text(COMPLETION_PRAYER, style = ArabicText.copy(fontSize = 16.sp, lineHeight = 32.sp), color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.padding(horizontal = 14.dp)) }
            if (lang != Lang.AR) item {
                Text(s.prayerMeaning, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, modifier = Modifier.padding(horizontal = 18.dp))
            }
            if (streak > 0) item { Text(s.streak(streak), color = Brand.emeraldBright, textAlign = TextAlign.Center) }
            if (reading == Reading.Morning) item { Text(s.seeYouEvening, fontSize = 12.sp, textAlign = TextAlign.Center) }
            if (reading == Reading.Evening) item { Text(s.seeYouMorning, fontSize = 12.sp, textAlign = TextAlign.Center) }
        }
    }
}

// MARK: Tasbih: tap anywhere or turn the crown to count

private val TARGETS = listOf(33, 99, 100)

@Composable
fun TasbihScreen() {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val s = strings(lang)
    val phrase = settings.tasbihPhrase.coerceIn(0, TasbihPhrases.ar.lastIndex)
    val target = settings.tasbihTarget.coerceAtLeast(1)
    val count = settings.tasbihCount

    val add: () -> Unit = {
        // After a full round the next tap starts a new one.
        val next = if (count >= target) 1 else count + 1
        settings.setTasbih(count = next, total = settings.tasbihTotal + 1)
        if (next == target) Haptics.done(ctx) else Haptics.tick(ctx)
    }
    val focus = remember { FocusRequester() }
    var crown by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { focus.requestFocus() }

    Box(
        modifier = Modifier.fillMaxSize()
            .onRotaryScrollEvent { e ->
                crown += e.verticalScrollPixels
                if (abs(crown) > 48f) { crown = 0f; add() }
                true
            }
            .focusRequester(focus).focusable()
            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null, onClick = add),
        contentAlignment = Alignment.Center,
    ) {
        CircularProgressIndicator(
            progress = { count.toFloat() / target },
            modifier = Modifier.fillMaxSize().padding(3.dp),
            strokeWidth = 7.dp,
            colors = ProgressIndicatorDefaults.colors(indicatorColor = if (count >= target) Brand.gold else Brand.emeraldBright),
        )
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center, modifier = Modifier.padding(22.dp)) {
            Text(
                TasbihPhrases.ar[phrase], style = ArabicText.copy(fontSize = 19.sp, lineHeight = 34.sp), color = Brand.gold, maxLines = 2,
                modifier = Modifier.clip(CircleShape).clickable {
                    settings.setTasbih(count = 0, phrase = (phrase + 1) % TasbihPhrases.ar.size)
                    Haptics.tick(ctx)
                }.padding(horizontal = 8.dp, vertical = 2.dp),
            )
            val meaning = TasbihPhrases.meaning(phrase, lang)
            if (meaning.isNotEmpty()) Text(meaning, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, textAlign = TextAlign.Center)
            Text(lang.num(count), fontSize = 44.sp, fontWeight = FontWeight.Bold, fontFamily = if (lang == Lang.AR) Amiri else null, color = MaterialTheme.colorScheme.onSurface)
            Text(
                s.ofTarget(lang.num(target)),
                fontSize = 13.sp, color = Brand.emeraldBright,
                modifier = Modifier.clip(CircleShape).clickable {
                    val t = TARGETS[(TARGETS.indexOf(target) + 1).mod(TARGETS.size)]
                    settings.setTasbih(count = 0, target = t)
                }.padding(horizontal = 10.dp, vertical = 2.dp),
            )
            Icon(
                painterResource(R.drawable.ic_reset), contentDescription = s.reset, tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 4.dp).size(30.dp).clip(CircleShape).clickable { settings.setTasbih(count = 0) }.padding(5.dp),
            )
        }
    }
}
