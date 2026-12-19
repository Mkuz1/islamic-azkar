package com.koussa.islamicazkar.wear

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.wear.compose.foundation.lazy.ScalingLazyColumn
import androidx.wear.compose.foundation.lazy.items
import androidx.wear.compose.foundation.lazy.rememberScalingLazyListState
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.FilledTonalButton
import androidx.wear.compose.material3.Icon
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.RadioButton
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.SwitchButton
import androidx.wear.compose.material3.Text
import androidx.wear.compose.material3.TitleCard
import com.koussa.islamicazkar.data.AzkarRepository
import com.koussa.islamicazkar.data.CalcMethod
import com.koussa.islamicazkar.data.Cities
import com.koussa.islamicazkar.data.Lang
import com.koussa.islamicazkar.data.Locator
import com.koussa.islamicazkar.data.Prayers
import com.koussa.islamicazkar.data.Reading
import com.koussa.islamicazkar.data.Settings
import com.koussa.islamicazkar.i18n.category
import com.koussa.islamicazkar.i18n.more
import com.koussa.islamicazkar.i18n.num
import com.koussa.islamicazkar.i18n.strings
import com.koussa.islamicazkar.R
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** The current time, refreshed every 20 seconds so countdowns stay right. */
@Composable
fun rememberNow() = produceState(System.currentTimeMillis()) {
    while (true) { delay(20_000); value = System.currentTimeMillis() }
}

/** Keeps list items clear of the round edge and the scroll indicator. */
fun androidx.compose.foundation.layout.PaddingValues.withSides() = androidx.compose.foundation.layout.PaddingValues(
    top = calculateTopPadding(), bottom = calculateBottomPadding(), start = 12.dp, end = 12.dp,
)

@Composable
private fun Header(text: String) {
    ListHeader { Text(text, textAlign = TextAlign.Center, maxLines = 2) }
}

// MARK: Home

@Composable
fun HomeScreen(nav: NavHostController) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val s = strings(lang); val m = more(lang); val w = wear(lang)
    val now by rememberNow()
    val place = settings.place
    val state = rememberScalingLazyListState()
    // Settings.method and asrHanafi are read so the times recompute when they change.
    val next = place?.let { settings.method; settings.asrHanafi; Prayers.next(ctx, it, now) }
    val due = remember(now, place) { WearRepo.dueReading(ctx, now) }
    val eveningFirst = due == Reading.Evening

    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides(), modifier = Modifier.fillMaxWidth()) {
            item {
                Text(
                    HijriText.today(ctx, lang, now), style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, maxLines = 1,
                )
            }
            item {
                if (next != null && place != null) {
                    val (idx, at) = next
                    val left = ((at - now) / 60_000L).coerceAtLeast(0)
                    TitleCard(
                        onClick = { nav.navigate(Routes.TIMES) },
                        title = { Text(m.nextPrayer, maxLines = 1) },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text(
                                m.prayers[idx], color = Brand.gold, fontWeight = FontWeight.Bold,
                                fontFamily = if (lang == Lang.AR) Amiri else null, fontSize = if (lang == Lang.AR) 24.sp else 20.sp,
                                maxLines = 1, modifier = Modifier.weight(1f),
                            )
                            Text(WearRepo.clock(lang, at, place.tz), fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
                        }
                        Text(w.inTime((left / 60).toInt(), (left % 60).toInt()), color = Brand.emeraldBright, style = MaterialTheme.typography.bodySmall)
                    }
                } else {
                    Button(
                        onClick = { nav.navigate(Routes.PLACE) }, modifier = Modifier.fillMaxWidth(),
                        icon = { Icon(painterResource(R.drawable.ic_mosque), null, tint = Color.Unspecified) },
                        label = { Text(m.prayerTimes) },
                        secondaryLabel = { Text(m.useMyLocation, maxLines = 2) },
                    )
                }
            }
            val readings = if (eveningFirst) listOf(Reading.Evening, Reading.Morning) else listOf(Reading.Morning, Reading.Evening)
            readings.forEach { r ->
                item {
                    val key = r.key()
                    val done = WearRepo.doneToday(ctx, key)
                    val highlight = r == due && !done
                    val label = if (r == Reading.Morning) s.morningAzkar else s.eveningAzkar
                    val icon = if (r == Reading.Morning) R.drawable.ic_sun else R.drawable.ic_moon
                    val sub = if (done) w.doneToday else s.azkar(WearRepo.items(ctx, r).size)
                    if (highlight) {
                        Button(
                            onClick = { nav.navigate(Routes.reader(key)) }, modifier = Modifier.fillMaxWidth(),
                            icon = { Icon(painterResource(icon), null, tint = Color.Unspecified) },
                            label = { Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis) }, secondaryLabel = { Text(sub) },
                        )
                    } else {
                        FilledTonalButton(
                            onClick = { nav.navigate(Routes.reader(key)) }, modifier = Modifier.fillMaxWidth(),
                            icon = { Icon(painterResource(icon), null, tint = Color.Unspecified) },
                            label = { Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis) }, secondaryLabel = { Text(sub) },
                        )
                    }
                }
            }
            item {
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.TASBIH) }, modifier = Modifier.fillMaxWidth(),
                    icon = { Icon(painterResource(R.drawable.ic_star), null, tint = Color.Unspecified) },
                    label = { Text(s.tasbih) },
                    secondaryLabel = { Text("${s.total}: ${lang.num(settings.tasbihTotal)}", maxLines = 1) },
                )
            }
            item {
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.CATEGORIES) }, modifier = Modifier.fillMaxWidth(),
                    label = { Text(w.allAzkar) }, secondaryLabel = { Text(s.book, maxLines = 1) },
                )
            }
            item {
                FilledTonalButton(onClick = { nav.navigate(Routes.TIMES) }, modifier = Modifier.fillMaxWidth(), label = { Text(m.prayerTimes) })
            }
            item {
                FilledTonalButton(onClick = { nav.navigate(Routes.SETTINGS) }, modifier = Modifier.fillMaxWidth(), label = { Text(s.settings) })
            }
            item {
                Text(
                    w.dedication, fontFamily = Amiri, fontSize = 13.sp, color = Brand.gold, textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 6.dp, start = 8.dp, end = 8.dp),
                )
            }
        }
    }
}

// MARK: Categories and chapters

@Composable
fun CategoriesScreen(nav: NavHostController) {
    val ctx = LocalContext.current
    val lang = Settings.get(ctx).lang
    val s = strings(lang)
    val data = remember { AzkarRepository.get(ctx) }
    val state = rememberScalingLazyListState()
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(s.categories) }
            items(data.categories) { c ->
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.chapters(c.key)) }, modifier = Modifier.fillMaxWidth(),
                    label = { Text(s.category(c.key), maxLines = 2) },
                    secondaryLabel = { Text(s.chapters(c.chapterIds.size), maxLines = 1) },
                )
            }
        }
    }
}

@Composable
fun ChaptersScreen(nav: NavHostController, cat: String) {
    val ctx = LocalContext.current
    val lang = Settings.get(ctx).lang
    val s = strings(lang)
    val data = remember { AzkarRepository.get(ctx) }
    val chapters = remember(cat) { data.categories.firstOrNull { it.key == cat }?.chapterIds.orEmpty().mapNotNull { data.chapterById[it] } }
    val state = rememberScalingLazyListState()
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(s.category(cat)) }
            items(chapters) { c ->
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.reader(Reading.OfChapter(c.id).key())) }, modifier = Modifier.fillMaxWidth(),
                    label = { Text(c.title(lang), maxLines = 3, fontFamily = if (lang == Lang.AR) Amiri else null) },
                    secondaryLabel = { Text(s.azkar(c.items.size), maxLines = 1) },
                )
            }
        }
    }
}

// MARK: Prayer times

@Composable
fun TimesScreen(nav: NavHostController) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val m = more(lang); val w = wear(lang)
    val now by rememberNow()
    val place = settings.place
    val state = rememberScalingLazyListState()
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(m.prayerTimes) }
            if (place == null) {
                item {
                    Button(onClick = { nav.navigate(Routes.PLACE) }, modifier = Modifier.fillMaxWidth(), label = { Text(m.useMyLocation, maxLines = 2) })
                }
            } else {
                settings.method; settings.asrHanafi
                val times = Prayers.times(ctx, place, now)
                val next = Prayers.next(ctx, place, now).first
                items((0..5).toList()) { i ->
                    val on = i == next && times[i] > now
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        val color = when {
                            on -> Brand.gold
                            i == Prayers.SUNRISE -> MaterialTheme.colorScheme.onSurfaceVariant
                            else -> MaterialTheme.colorScheme.onSurface
                        }
                        Text(m.prayers[i], color = color, fontWeight = if (on) FontWeight.Bold else FontWeight.Normal, modifier = Modifier.weight(1f))
                        Text(WearRepo.clock(lang, times[i], place.tz), color = color, fontWeight = if (on) FontWeight.Bold else FontWeight.Normal)
                    }
                }
                item {
                    FilledTonalButton(
                        onClick = { nav.navigate(Routes.PLACE) }, modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                        label = { Text(w.settingsPlace) }, secondaryLabel = { Text(place.label(lang), maxLines = 1) },
                    )
                }
                item {
                    Text(
                        m.methods.getOrElse(settings.method) { "" }, style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center,
                    )
                }
            }
        }
    }
}

// MARK: Settings

@Composable
fun SettingsScreen(nav: NavHostController) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val s = strings(lang); val m = more(lang); val w = wear(lang)
    val state = rememberScalingLazyListState()
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(s.settings) }
            item { Text(s.language, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            items(listOf(Lang.AR to "العربية", Lang.EN to "English", Lang.FR to "Français")) { (l, name) ->
                RadioButton(
                    selected = lang == l, onSelect = { settings.updateLang(l); WearRepo.refreshSurfaces(ctx) },
                    modifier = Modifier.fillMaxWidth(), label = { Text(name) },
                )
            }
            item {
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.PLACE) }, modifier = Modifier.fillMaxWidth(),
                    label = { Text(m.location) }, secondaryLabel = { Text(settings.place?.label(lang) ?: m.notSet, maxLines = 1) },
                )
            }
            item {
                FilledTonalButton(
                    onClick = { nav.navigate(Routes.METHOD) }, modifier = Modifier.fillMaxWidth(),
                    label = { Text(m.method, maxLines = 2) }, secondaryLabel = { Text(m.methods.getOrElse(settings.method) { "" }, maxLines = 2) },
                )
            }
            item {
                SwitchButton(
                    checked = settings.asrHanafi, onCheckedChange = { settings.updateAsrHanafi(it); WearRepo.refreshSurfaces(ctx) },
                    modifier = Modifier.fillMaxWidth(), label = { Text(m.asrHanafi) },
                )
            }
            if (lang != Lang.AR) item {
                SwitchButton(
                    checked = settings.showMeaning, onCheckedChange = { settings.updateShowMeaning(it) },
                    modifier = Modifier.fillMaxWidth(), label = { Text(s.showMeaning, maxLines = 2) },
                )
            }
            item {
                SwitchButton(
                    checked = settings.haptics, onCheckedChange = { settings.updateHaptics(it) },
                    modifier = Modifier.fillMaxWidth(), label = { Text(s.haptics, maxLines = 2) },
                )
            }
            item {
                val version = remember { runCatching { ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName }.getOrNull().orEmpty() }
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(top = 8.dp)) {
                    Text(s.book, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("${w.version} $version", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}

@Composable
fun MethodScreen(onDone: () -> Unit) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val m = more(settings.lang)
    val state = rememberScalingLazyListState(initialCenterItemIndex = settings.method + 1)
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(m.method) }
            items(CalcMethod.entries.toList()) { method ->
                RadioButton(
                    selected = settings.method == method.ordinal,
                    onSelect = { settings.updateMethod(method.ordinal); WearRepo.refreshSurfaces(ctx); onDone() },
                    modifier = Modifier.fillMaxWidth(), label = { Text(m.methods.getOrElse(method.ordinal) { method.name }, maxLines = 3) },
                )
            }
        }
    }
}

@Composable
fun PlaceScreen(onDone: () -> Unit) {
    val ctx = LocalContext.current
    val settings = Settings.get(ctx)
    val lang = settings.lang
    val m = more(lang)
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf<String?>(null) }
    val locate: () -> Unit = {
        status = m.locating
        scope.launch {
            val p = runCatching { Locator.find(ctx) }.getOrNull()
            if (p != null) {
                settings.updatePlace(p); WearRepo.refreshSurfaces(ctx); status = null; onDone()
            } else status = m.locationFailed
        }
    }
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) locate() else status = m.locationFailed
    }
    val state = rememberScalingLazyListState()
    ScreenScaffold(scrollState = state) { padding ->
        ScalingLazyColumn(state = state, contentPadding = padding.withSides()) {
            item { Header(m.location) }
            item {
                Button(
                    onClick = { permission.launch(Manifest.permission.ACCESS_COARSE_LOCATION) }, modifier = Modifier.fillMaxWidth(),
                    icon = { Icon(painterResource(R.drawable.ic_mosque), null, modifier = Modifier.size(ButtonDefaults.IconSize), tint = Color.Unspecified) },
                    label = { Text(m.useMyLocation, maxLines = 2) },
                )
            }
            status?.let { msg -> item { Text(msg, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center, color = Brand.goldLight) } }
            item { Text(m.chooseCity, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            items(Cities.all) { c ->
                RadioButton(
                    selected = settings.place?.let { it.lat == c.lat && it.lng == c.lng } == true,
                    onSelect = { settings.updatePlace(c); WearRepo.refreshSurfaces(ctx); onDone() },
                    modifier = Modifier.fillMaxWidth(), label = { Text(c.label(lang), maxLines = 2) },
                )
            }
        }
    }
}
