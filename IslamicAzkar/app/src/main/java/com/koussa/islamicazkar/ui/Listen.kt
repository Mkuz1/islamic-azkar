package com.koussa.islamicazkar.ui

import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.KeyboardDoubleArrowDown
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.koussa.islamicazkar.data.AzkarRepository
import com.koussa.islamicazkar.data.Lang
import com.koussa.islamicazkar.data.Zikr
import com.koussa.islamicazkar.i18n.listenTexts
import com.koussa.islamicazkar.i18n.num
import com.koussa.islamicazkar.ui.glass.AccentButton
import com.koussa.islamicazkar.ui.glass.Glass
import com.koussa.islamicazkar.ui.glass.Hairline
import com.koussa.islamicazkar.ui.glass.glass
import com.koussa.islamicazkar.ui.glass.pressable
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import java.util.concurrent.Executors

/** The app's recorded azkar audio: one file per dhikr and language on islamicazkar.net, downloaded the
 *  first time it is played and kept for offline use. Call off the main thread. */
object RecordedAudio {
    private const val BASE = "https://islamicazkar.net/audio/v1/"

    private val locks = HashMap<String, Any>()
    private val prefetcher = Executors.newSingleThreadExecutor()

    /** Fetches these recordings one after another in the background; stops at the first that can't
     *  be had (offline, or not recorded). */
    fun prefetch(ctx: Context, list: List<Pair<Int, Lang>>, keepGoing: () -> Boolean) = prefetcher.execute {
        for ((id, lang) in list) {
            if (!keepGoing() || file(ctx, id, lang) == null) return@execute
        }
    }

    // Corrected recordings: the site lists a fingerprint of every recording (audio-index.json,
    // "ar/10080": "1f3a9c0e"). A kept copy whose fingerprint differs (or was kept before fingerprints
    // existed) is downloaded again, so a corrected recording reaches every device. Offline, the kept copy plays.
    private const val INDEX = "https://islamicazkar.net/audio-index.json"
    @Volatile private var index: Map<String, String>? = null
    @Volatile private var indexLoaded = false
    private var kept: MutableMap<String, String>? = null

    private fun readMap(f: File): MutableMap<String, String>? = runCatching {
        val o = org.json.JSONObject(f.readText())
        o.keys().asSequence().associateWith { o.getString(it) }.toMutableMap()
    }.getOrNull()

    private val prepLock = Any()

    /** The site's fingerprints, fetched once a launch (the last ones are kept for offline use). Off the main thread. */
    fun prepare(ctx: Context) {
        synchronized(prepLock) { prepareLocked(ctx) }
    }

    private fun prepareLocked(ctx: Context) {
        if (indexLoaded) return
        val saved = File(dir(ctx), "index.json")
        index = runCatching {
            val c = URL(INDEX).openConnection() as HttpURLConnection
            c.connectTimeout = 6000; c.readTimeout = 10000; c.useCaches = false
            try {
                if (c.responseCode != 200) null else {
                    val text = c.inputStream.bufferedReader().use { it.readText() }
                    dir(ctx).mkdirs(); saved.writeText(text)
                    readMap(saved)
                }
            } finally { c.disconnect() }
        }.getOrNull() ?: readMap(saved)
        indexLoaded = true
    }

    @Synchronized private fun keptMap(ctx: Context): MutableMap<String, String> =
        kept ?: (readMap(File(dir(ctx), "kept.json")) ?: mutableMapOf()).also { kept = it }

    /** A kept copy that the site has replaced since it was downloaded. */
    private fun outdated(ctx: Context, key: String): Boolean {
        val want = index?.get(key) ?: return false
        return synchronized(this) { keptMap(ctx)[key] } != want
    }

    @Synchronized private fun markKept(ctx: Context, key: String) {
        val m = keptMap(ctx)
        index?.get(key)?.let { m[key] = it } ?: m.remove(key)
        runCatching { File(dir(ctx), "kept.json").writeText(org.json.JSONObject(m as Map<*, *>).toString()) }
    }

    fun file(ctx: Context, id: Int, lang: Lang): File? {
        val code = lang.code
        val key = "$code/$id"
        val local = local(ctx, id, lang)
        prepare(ctx)
        val have = local.isFile && local.length() > 0
        if (have && !outdated(ctx, key)) return local
        // One download per file, even when playing and prefetching ask for it at once.
        val lock = synchronized(locks) { locks.getOrPut(local.path) { Any() } }
        synchronized(lock) {
            if (local.isFile && local.length() > 0 && !outdated(ctx, key)) return local
            val got = download(code, id, local)
            if (got != null) markKept(ctx, key)
            return got ?: if (have) local else null   // offline: the copy kept before
        }
    }

    /** Kept with the app's files (not its cache), so downloads stay for offline listening. */
    private fun dir(ctx: Context) = File(ctx.filesDir, "listen-v1")
    private fun local(ctx: Context, id: Int, lang: Lang) = File(dir(ctx), "${lang.code}/$id.m4a")
    /** Kept on the device, and not replaced on the site since (as far as the last fingerprints know). */
    fun isSaved(ctx: Context, id: Int, lang: Lang) =
        local(ctx, id, lang).let { it.isFile && it.length() > 0 } && !outdated(ctx, "${lang.code}/$id")
    fun removeAll(ctx: Context) { dir(ctx).deleteRecursively(); synchronized(this) { kept = null } }

    private fun download(code: String, id: Int, local: File): File? {
        return runCatching {
            val c = URL("$BASE$code/$id.m4a").openConnection() as HttpURLConnection
            c.connectTimeout = 8000; c.readTimeout = 15000; c.useCaches = false
            try {
                if (c.responseCode != 200) return null
                local.parentFile?.mkdirs()
                val tmp = File(local.path + ".part")
                c.inputStream.use { i -> tmp.outputStream().use { o -> i.copyTo(o) } }
                if (local.exists()) local.delete()   // an outdated copy: replaced
                if (tmp.renameTo(local)) local else null
            } finally { c.disconnect() }
        }.getOrNull()
    }
}

/** Settings → "Download azkar audio": every dhikr's recording in the app's language, kept on the
 *  device so listening works without a connection. */
object AudioDownloads {
    var running by mutableStateOf(false); private set
    var done by mutableIntStateOf(0); private set
    var total by mutableIntStateOf(0); private set
    /** The last run stopped early: offline, or the recordings aren't on the server. */
    var failed by mutableStateOf(false); private set
    val complete get() = total > 0 && done == total

    @Volatile private var stop = false
    private val main = Handler(Looper.getMainLooper())

    /** Each dhikr once, with the language it is read in for the app's language. */
    private fun list(ctx: Context, lang: Lang) = AzkarRepository.get(ctx).zikrById.values.sortedBy { it.id }
        .map { it.id to ListenPlayer.spokenLang(it, lang) }

    fun refresh(ctx: Context, lang: Lang) {
        if (running) return
        val l = list(ctx, lang)
        total = l.size
        done = l.count { RecordedAudio.isSaved(ctx, it.first, it.second) }
    }

    fun start(ctx: Context, lang: Lang) {
        if (running) return
        stop = false; failed = false; running = true
        Thread { begin(ctx.applicationContext, lang) }.start()
    }

    private fun begin(app: Context, lang: Lang) {
        val l = list(app, lang)
        main.post { total = l.size; done = 0 }
        val next = java.util.concurrent.atomic.AtomicInteger(0)
        val streak = java.util.concurrent.atomic.AtomicInteger(0)
        val left = java.util.concurrent.atomic.AtomicInteger(4)
        val pool = Executors.newFixedThreadPool(4)
        // The site's fingerprints first: a kept copy that was corrected since counts as not downloaded.
        RecordedAudio.prepare(app)
        val todo = l.filterNot { RecordedAudio.isSaved(app, it.first, it.second) }
        main.post { done = l.size - todo.size }
        repeat(4) {
            pool.execute {
                while (!stop && streak.get() < 8) {
                    val i = next.getAndIncrement()
                    if (i >= todo.size) break
                    val ok = RecordedAudio.file(app, todo[i].first, todo[i].second) != null
                    if (ok) streak.set(0) else streak.incrementAndGet()
                    main.post { if (ok) done++ }
                }
                if (left.decrementAndGet() == 0) main.post {
                    running = false
                    failed = !stop && done < total
                    pool.shutdown()
                }
            }
        }
    }

    fun cancel() { stop = true }

    fun remove(ctx: Context, lang: Lang) {
        stop = true
        RecordedAudio.removeAll(ctx)
        failed = false
        running = false
        refresh(ctx, lang)
    }
}

/** What the open reader offers to the player: its azkar, its language, and the dhikr in view.
 *  [key] names the reading, so reopening it finds the one that is playing. */
class ListenSource(val key: String, val items: List<Zikr>, val lang: Lang, val title: String, val focused: () -> Int)

/** The text read aloud for a dhikr, and the voice to read it with. */
data class Spoken(val text: String, val locale: Locale)

/**
 * Reads the reader's azkar aloud: the Arabic text in Arabic, otherwise the meaning in the app's
 * language (the Arabic when there is none). Plays the app's recorded audio (Quran verses recited by
 * Salah Bukhatir), downloaded once and kept; when it can't be had, the system text-to-speech reads.
 * Each dhikr is read once; "play all" goes on to the next one by itself.
 * One player for the whole app ([shared]): it keeps playing when the reader closes or the app goes
 * to the background ([ListenService] holds it in the foreground with a notification).
 */
@Stable
class ListenPlayer {
    /** Set by the open reader (null when no reader is open). */
    var source by mutableStateOf<ListenSource?>(null)
    var menuOpen by mutableStateOf(false)
    /** The no-voice message is showing. */
    var noVoice by mutableStateOf(false)

    var active by mutableStateOf(false); private set
    var paused by mutableStateOf(false); private set
    var index by mutableIntStateOf(0); private set
    var total by mutableIntStateOf(0); private set
    /** "Listen to all": go on to the next dhikr when one ends. */
    var all by mutableStateOf(false); private set
    /** The reader that is being read aloud. */
    var playing by mutableStateOf<ListenSource?>(null); private set
    /** The title of the reading being read aloud (the player bar and the notification show it). */
    var title by mutableStateOf(""); private set

    /** Called after each change of what plays (the notification follows it). */
    var onChange: (() -> Unit)? = null

    /** True while the reading named [key] is being read aloud. */
    fun isPlaying(key: String) = active && playing?.key == key

    private var app: Context? = null
    private var tts: TextToSpeech? = null
    private var ready = false
    private var pendingSpeak: (() -> Unit)? = null
    private var media: MediaPlayer? = null
    private var gen = 0
    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newSingleThreadExecutor()
    private var focus: AudioFocusRequest? = null
    /** Paused for a call or another app's sound: go on when it is over. */
    private var resumeOnGain = false

    fun play(ctx: Context, from: Int, all: Boolean, src: ListenSource? = source) {
        if (src == null || src.items.isEmpty()) return
        app = ctx.applicationContext
        menuOpen = false
        playing = src
        title = src.title
        this.all = all
        total = src.items.size
        index = from.coerceIn(0, total - 1)
        paused = false
        active = true
        requestFocus()
        startCurrent()
        ListenService.start(app!!)
        // "Play all": fetch the rest of the reading now, so each one starts at once.
        if (all) {
            val rest = src.items.drop(index + 1).map { it.id to spokenLang(it, src.lang) }
            RecordedAudio.prefetch(app!!, rest) { active && playing === src }
        }
    }

    fun pause() {
        if (!active) return
        resumeOnGain = false
        paused = true
        val m = media
        if (m != null) { runCatching { m.pause() } } else { gen++; tts?.stop() }
        changed()
    }

    fun resume() {
        if (!active) return
        resumeOnGain = false
        paused = false
        requestFocus()
        val m = media
        if (m != null) runCatching { m.start() }.onFailure { startCurrent() } else startCurrent()
        changed()
    }

    fun toggle() = if (paused) resume() else pause()

    fun next() = jump(index + 1)
    fun previous() = jump(index - 1)

    private fun jump(i: Int) {
        if (!active || i !in 0 until total) return
        index = i
        paused = false
        startCurrent()
    }

    fun stop() {
        gen++
        active = false
        paused = false
        playing = null
        pendingSpeak = null
        resumeOnGain = false
        tts?.stop()
        releaseMedia()
        abandonFocus()
        changed()
    }

    /** A reader is closing: it no longer offers its azkar. What is playing goes on. */
    fun release(src: ListenSource) {
        if (source === src) { source = null; menuOpen = false }
    }

    /** Back to nothing playing and nothing showing (screenshot tests share the one player). */
    fun reset() {
        stop()
        source = null; menuOpen = false; noVoice = false; title = ""
    }

    fun shutdown() {
        stop()
        tts?.shutdown()
        tts = null
        ready = false
    }

    /** Shows the player as if reading dhikr [index] (screenshots; no speech). */
    fun preview(index: Int, total: Int, all: Boolean = true, paused: Boolean = false) {
        this.index = index; this.total = total; this.all = all; this.paused = paused; active = true
    }

    private fun changed() { onChange?.invoke() }

    /** Other apps' sound pauses for the azkar; a call or another player pauses them. */
    private val focusListener = AudioManager.OnAudioFocusChangeListener { change ->
        main.post {
            when (change) {
                AudioManager.AUDIOFOCUS_LOSS -> pause()
                AudioManager.AUDIOFOCUS_LOSS_TRANSIENT, AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK ->
                    if (active && !paused) { pause(); resumeOnGain = true }
                AudioManager.AUDIOFOCUS_GAIN -> if (resumeOnGain && active && paused) resume()
            }
        }
    }

    private fun requestFocus() {
        val am = app?.getSystemService(AudioManager::class.java) ?: return
        val req = focus ?: AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
            )
            .setOnAudioFocusChangeListener(focusListener, main)
            .build().also { focus = it }
        runCatching { am.requestAudioFocus(req) }
    }

    private fun abandonFocus() {
        val req = focus ?: return
        runCatching { app?.getSystemService(AudioManager::class.java)?.abandonAudioFocusRequest(req) }
    }

    private fun releaseMedia() {
        media?.let { m -> runCatching { m.stop() }; m.release() }
        media = null
    }

    /** The recording of the current dhikr when it can be had, otherwise the system voice. */
    private fun startCurrent() {
        val src = playing ?: return stop()
        val z = src.items.getOrNull(index) ?: return stop()
        val ctx = app ?: return
        gen++
        val g = gen
        tts?.stop()
        releaseMedia()
        changed()
        val lang = spokenLang(z, src.lang)
        io.execute {
            val f = RecordedAudio.file(ctx, z.id, lang)
            main.post {
                if (g != gen || !active) return@post
                if (f == null || !playFile(f, g)) speakWithVoice(g)
            }
        }
    }

    private fun playFile(f: File, g: Int): Boolean = runCatching {
        val m = MediaPlayer()
        m.setAudioAttributes(
            AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
        )
        // Keeps the CPU awake while a dhikr plays with the screen off.
        app?.let { m.setWakeMode(it, PowerManager.PARTIAL_WAKE_LOCK) }
        m.setDataSource(f.path)
        m.setOnCompletionListener { main.postDelayed({ finished("zikr-$g") }, 600) }
        m.prepare()
        media = m
        if (!paused) m.start()
        true
    }.getOrElse { releaseMedia(); false }

    private fun speakWithVoice(g: Int) {
        val ctx = app ?: return
        val speak = speak@{
            if (g != gen || !active) return@speak
            val z = playing?.items?.getOrNull(index) ?: return@speak stop()
            val engine = tts ?: return@speak
            val spoken = spokenText(z, playing!!.lang)
            val r = engine.setLanguage(spoken.locale)
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                stop(); noVoice = true
                return@speak
            }
            if (!paused) engine.speak(spoken.text, TextToSpeech.QUEUE_FLUSH, null, "zikr-$g")
        }
        if (tts == null) {
            pendingSpeak = speak
            tts = TextToSpeech(ctx) { status ->
                main.post {
                    if (status == TextToSpeech.SUCCESS) {
                        ready = true
                        tts?.setOnUtteranceProgressListener(progress)
                        pendingSpeak?.invoke()
                    } else {
                        tts?.shutdown(); tts = null; ready = false
                        stop(); noVoice = true
                    }
                    pendingSpeak = null
                }
            }
        } else if (ready) speak() else pendingSpeak = speak
    }

    private val progress = object : UtteranceProgressListener() {
        override fun onStart(utteranceId: String?) {}
        override fun onDone(utteranceId: String?) { main.post { finished(utteranceId) } }
        @Deprecated("Deprecated in Java")
        override fun onError(utteranceId: String?) { main.post { finished(utteranceId) } }
        override fun onError(utteranceId: String?, errorCode: Int) { main.post { finished(utteranceId) } }
    }

    private fun finished(id: String?) {
        if (id != "zikr-$gen" || !active || paused) return
        releaseMedia()
        if (all && index + 1 < total) { index++; startCurrent() } else stop()
    }

    companion object {
        /** The app's one player: it outlives the screens and the activity. */
        val shared by lazy { ListenPlayer() }

        private val AR_VOICE: Locale = Locale("ar", "SA")

        fun locale(lang: Lang): Locale = when (lang) {
            Lang.AR -> AR_VOICE
            Lang.EN -> Locale.US
            Lang.FR -> Locale.FRANCE
        }

        /** The language a dhikr is read in: the app's, or Arabic when it has no meaning in it. */
        fun spokenLang(z: Zikr, lang: Lang): Lang =
            if (lang == Lang.AR || clean(z.meaning(lang), lang).isEmpty()) Lang.AR else lang

        /** The Arabic in Arabic; otherwise the meaning, or the Arabic when it has none in that language. */
        fun spokenText(z: Zikr, lang: Lang): Spoken {
            val m = if (lang == Lang.AR) "" else clean(z.meaning(lang), lang)
            return if (m.isNotEmpty()) Spoken(m, locale(lang)) else Spoken(clean(z.ar, Lang.AR), AR_VOICE)
        }

        /** Verse numbers in the meanings, e.g. "(1)". */
        private val verseNumber = Regex("\\(\\s*[0-9٠-٩]+\\s*\\)")
        private val unspoken = Regex("[﴿﴾«»\"“”\\[\\](){}۝۞*ۖ-ۭ]")

        /** Drops what a voice can't say (Quranic brackets and pause marks); says the salutation. */
        fun clean(text: String, lang: Lang): String = text
            .replace("ﷺ", when (lang) { Lang.AR -> " صلى الله عليه وسلم "; Lang.EN -> ", peace be upon him, "; Lang.FR -> ", paix et salut sur lui, " })
            .replace(verseNumber, " ")
            .replace(unspoken, " ")
            .replace(Regex("\\s+([,.;:!?،])"), "$1")
            .replace(Regex("\\s+"), " ")
            .trim()
    }
}

/** The reader's play button, at the top end of the navigation layer. */
@Composable
fun ListenButton(player: ListenPlayer, modifier: Modifier) {
    val t = listenTexts(Glass.lang)
    val g = Glass.colors
    com.koussa.islamicazkar.ui.glass.GlassIconButton(
        icon = if (player.active) Icons.Rounded.GraphicEq else Icons.Rounded.PlayArrow,
        contentDescription = t.listen, modifier = modifier,
        tint = if (player.active) g.accent else g.text,
    ) { player.menuOpen = !player.menuOpen }
}

/** The two choices under the play button: this dhikr, or all of them from here. */
@Composable
fun ListenMenu(player: ListenPlayer, tv: Boolean) {
    val ctx = LocalContext.current
    val g = Glass.colors
    val t = listenTexts(Glass.lang)
    AnimatedVisibility(player.menuOpen, enter = fadeIn(tween(160)), exit = fadeOut(tween(120))) {
        Box(
            Modifier.fillMaxSize().clickable(remember { MutableInteractionSource() }, null) { player.menuOpen = false },
            contentAlignment = Alignment.TopEnd,
        ) {
            Column(
                (if (tv) Modifier.padding(end = 48.dp, top = 84.dp) else Modifier.statusBarsPadding().padding(end = 16.dp, top = 58.dp))
                    .widthIn(min = 230.dp, max = 300.dp)
                    .glass(RoundedCornerShape(22.dp), strong = true, blurRadius = 30.dp, elevation = 16.dp)
                    .clickable(remember { MutableInteractionSource() }, null) { },
            ) {
                MenuRow(Icons.Rounded.PlayArrow, t.listenThis) {
                    val src = player.source ?: return@MenuRow
                    player.play(ctx, src.focused(), all = false)
                }
                Hairline(Modifier.padding(start = 52.dp))
                MenuRow(Icons.Rounded.KeyboardDoubleArrowDown, t.listenAll) {
                    player.play(ctx, 0, all = true)
                }
                if (player.active) {
                    Hairline(Modifier.padding(start = 52.dp))
                    MenuRow(Icons.Rounded.Stop, t.stop, tint = g.text2) { player.stop(); player.menuOpen = false }
                }
            }
        }
    }
}

@Composable
private fun MenuRow(icon: ImageVector, label: String, tint: Color = Glass.colors.accent, onClick: () -> Unit) {
    val g = Glass.colors
    Row(
        Modifier.fillMaxWidth().pressable(onClick).padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = tint, modifier = Modifier.size(22.dp))
        Spacer(Modifier.width(14.dp))
        Text(label, color = g.text, fontSize = 16.sp, fontWeight = FontWeight.Medium)
    }
}

/** The small player that stays above the tab bar, on every screen, while azkar are being read aloud. */
@Composable
fun ListenBar(player: ListenPlayer, modifier: Modifier) {
    val g = Glass.colors
    val lang = Glass.lang
    val s = Glass.s
    val t = listenTexts(lang)
    var lastTitle by remember { mutableStateOf("") }
    player.title.ifEmpty { player.source?.title.orEmpty() }.takeIf { it.isNotEmpty() }?.let { lastTitle = it }
    AnimatedVisibility(
        player.active, modifier = modifier,
        enter = fadeIn() + slideInVertically { it / 2 } + scaleIn(initialScale = 0.96f),
        exit = fadeOut() + slideOutVertically { it / 2 } + scaleOut(targetScale = 0.96f),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .height(60.dp)
                .glass(RoundedCornerShape(50), strong = true, elevation = 12.dp)
                .padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            BarButton(Icons.Rounded.Stop, t.stop, g.text2, 40.dp) { player.stop() }
            Column(Modifier.weight(1f).padding(horizontal = 6.dp)) {
                Text(
                    "${lang.num(player.index + 1)} ${s.ofTarget(lang.num(player.total))}",
                    color = g.text, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1,
                )
                Text(
                    lastTitle, color = g.text2, fontSize = 12.5.sp, maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            // Media controls keep their left-to-right order in Arabic too (as on YouTube, Spotify).
            androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
            Row(verticalAlignment = Alignment.CenterVertically) {
            BarButton(Icons.Rounded.SkipPrevious, t.previous, if (player.index > 0) g.text else g.text3, 44.dp) { player.previous() }
            Box(
                Modifier.size(46.dp).pressable({ if (player.paused) player.resume() else player.pause() }, squish = true)
                    .clip(CircleShape).background(g.accent),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    if (player.paused) Icons.Rounded.PlayArrow else Icons.Rounded.Pause,
                    if (player.paused) t.resume else t.pause, tint = g.onAccent, modifier = Modifier.size(26.dp),
                )
            }
            BarButton(Icons.Rounded.SkipNext, t.next, if (player.index + 1 < player.total) g.text else g.text3, 44.dp) { player.next() }
            }
            }
        }
    }
}

@Composable
private fun BarButton(icon: ImageVector, desc: String, tint: Color, size: Dp, onClick: () -> Unit) {
    Box(Modifier.size(size).clip(CircleShape).pressable(onClick), contentAlignment = Alignment.Center) {
        Icon(icon, desc, tint = tint, modifier = Modifier.size(size * 0.58f))
    }
}

/** No voice is installed for the language: say so, and offer the system's voice download. */
@Composable
fun NoVoiceCard(player: ListenPlayer) {
    val ctx = LocalContext.current
    val g = Glass.colors
    val s = Glass.s
    val t = listenTexts(Glass.lang)
    if (!player.noVoice) return
    Box(
        Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.32f))
            .clickable(remember { MutableInteractionSource() }, null) { player.noVoice = false },
        contentAlignment = Alignment.Center,
    ) {
        Column(
            Modifier.padding(32.dp).widthIn(max = 360.dp)
                .glass(RoundedCornerShape(28.dp), strong = true, blurRadius = 30.dp, elevation = 20.dp)
                .clickable(remember { MutableInteractionSource() }, null) { }
                .padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Icon(Icons.Rounded.GraphicEq, null, tint = g.accent, modifier = Modifier.size(36.dp))
            Text(
                t.noVoice, color = g.text, fontSize = 17.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center,
                modifier = Modifier.padding(top = 10.dp, bottom = 18.dp),
            )
            AccentButton(t.installVoice, Modifier.fillMaxWidth()) {
                player.noVoice = false
                openVoiceSettings(ctx)
            }
            Text(
                s.cancel, color = g.accent, fontSize = 16.sp, fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(top = 6.dp).pressable({ player.noVoice = false }).padding(horizontal = 20.dp, vertical = 10.dp),
            )
        }
    }
}

/** The engine's voice download, or else the system text-to-speech settings. */
private fun openVoiceSettings(ctx: Context) {
    val intents = listOf(
        Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA),
        Intent("com.android.settings.TTS_SETTINGS"),
        Intent(android.provider.Settings.ACTION_SETTINGS),
    )
    for (i in intents) {
        try {
            ctx.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            return
        } catch (_: Exception) { }
    }
}

/** "Play all" at the top of a reading, with its text; "Stop" while that reading is playing. */
@Composable
fun PlayAllButton(player: ListenPlayer, source: ListenSource, modifier: Modifier = Modifier) {
    val ctx = LocalContext.current
    val g = Glass.colors
    val t = listenTexts(Glass.lang)
    val on = player.isPlaying(source.key)
    Row(
        modifier
            .pressable({ if (on) player.stop() else player.play(ctx, 0, all = true, src = source) }, squish = true)
            .clip(RoundedCornerShape(50))
            .background(if (on) g.fillGray else g.accent)
            .padding(start = 12.dp, end = 16.dp, top = 9.dp, bottom = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val tint = if (on) g.text else g.onAccent
        Icon(if (on) Icons.Rounded.Stop else Icons.Rounded.PlayArrow, null, tint = tint, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(6.dp))
        Text(if (on) t.stop else t.listenAll, color = tint, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** Space the screens leave under their content while the player bar shows. */
val ListenBarSpace: Dp = 72.dp
