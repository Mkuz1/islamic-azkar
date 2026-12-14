package com.koussa.islamicazkar.ui

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.koussa.islamicazkar.MainActivity
import com.koussa.islamicazkar.R
import com.koussa.islamicazkar.data.Settings
import com.koussa.islamicazkar.i18n.listenTexts
import com.koussa.islamicazkar.i18n.num
import com.koussa.islamicazkar.i18n.strings

/**
 * Keeps the azkar playing when the app leaves the screen (home button, screen off): a media
 * playback foreground service with the player's notification (the reading, the dhikr number,
 * play / pause and stop) and a media session for the lock screen, headphones and car.
 * It follows [ListenPlayer.shared] and stops itself when the player stops.
 */
class ListenService : Service() {
    private val player get() = ListenPlayer.shared
    private var session: MediaSession? = null
    private var wake: PowerManager.WakeLock? = null
    private var foreground = false
    private val listener: () -> Unit = { update() }

    /** Headphones unplugged: pause instead of reading aloud through the speaker. */
    private val noisy = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            if (i.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY) player.pause()
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        session = MediaSession(this, "listen").apply {
            setCallback(object : MediaSession.Callback() {
                override fun onPlay() = player.resume()
                override fun onPause() = player.pause()
                override fun onSkipToNext() = player.next()
                override fun onSkipToPrevious() = player.previous()
                override fun onStop() = player.stop()
                override fun onCustomAction(action: String, extras: android.os.Bundle?) {
                    if (action == ACTION_STOP) player.stop()
                }
            })
            isActive = true
        }
        wake = getSystemService(PowerManager::class.java)
            ?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "IslamicAzkar:listen")
            ?.apply { setReferenceCounted(false) }
        ContextCompat.registerReceiver(
            this, noisy, IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY), ContextCompat.RECEIVER_NOT_EXPORTED,
        )
        player.onChange = listener
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Started with startForegroundService: it must go to the foreground, even to stop at once.
        if (!foreground) goForeground()
        when (intent?.action) {
            ACTION_TOGGLE -> player.toggle()
            ACTION_NEXT -> player.next()
            ACTION_PREVIOUS -> player.previous()
            ACTION_STOP -> player.stop()
        }
        update()
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        if (player.onChange === listener) player.onChange = null
        runCatching { unregisterReceiver(noisy) }
        wake?.let { if (it.isHeld) it.release() }
        session?.release()
        session = null
        super.onDestroy()
    }

    private fun goForeground() {
        runCatching {
            ServiceCompat.startForeground(this, ID, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
            foreground = true
        }
    }

    /** The notification and the media session follow the player; nothing playing ends the service. */
    private fun update() {
        if (!player.active) { finish(); return }
        if (!foreground) goForeground()
        else runCatching { getSystemService(NotificationManager::class.java)?.notify(ID, notification()) }
        val (title, line) = texts()
        session?.setMetadata(
            MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, line)
                .build(),
        )
        session?.setPlaybackState(
            PlaybackState.Builder()
                .setState(
                    if (player.paused) PlaybackState.STATE_PAUSED else PlaybackState.STATE_PLAYING,
                    PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f,
                )
                .setActions(
                    PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or
                        PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_STOP,
                )
                // The system's media controls (Android 13+) show stop only as a custom action.
                .addCustomAction(PlaybackState.CustomAction.Builder(ACTION_STOP, listenTexts(lang()).stop, R.drawable.ic_listen_stop).build())
                .build(),
        )
        // The CPU stays awake between two azkar (the next one may still be downloading).
        wake?.let { if (player.paused) { if (it.isHeld) it.release() } else it.acquire(3 * 60 * 60 * 1000L) }
    }

    private fun finish() {
        wake?.let { if (it.isHeld) it.release() }
        session?.isActive = false
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
        foreground = false
        stopSelf()
    }

    private fun lang() = player.playing?.lang ?: Settings.get(this).lang

    /** The reading's title, and "3 of 25". */
    private fun texts(): Pair<String, String> {
        val lang = lang()
        val title = player.title.ifEmpty { getString(R.string.app_name) }
        val line = if (player.total > 0) "${lang.num(player.index + 1)} ${strings(lang).ofTarget(lang.num(player.total))}" else ""
        return title to line
    }

    private fun notification(): Notification {
        val lang = lang()
        val t = listenTexts(lang)
        getSystemService(NotificationManager::class.java)?.createNotificationChannel(
            NotificationChannel(CHANNEL, t.channel, NotificationManager.IMPORTANCE_LOW).apply {
                setShowBadge(false)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            },
        )
        // Tapping the notification opens the reading being read.
        val openIntent = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        player.playing?.key?.let { openIntent.putExtra(MainActivity.EXTRA_OPEN, it) }
        val open = PendingIntent.getActivity(
            this, ID, openIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        fun action(icon: Int, label: String, act: String, code: Int) = Notification.Action.Builder(
            Icon.createWithResource(this, icon), label,
            PendingIntent.getService(
                this, code, Intent(this, ListenService::class.java).setAction(act),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            ),
        ).build()
        val (title, line) = texts()
        val style = Notification.MediaStyle().setShowActionsInCompactView(1, 3)
        session?.let { style.setMediaSession(it.sessionToken) }
        return Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_star)
            .setColor(0xFF0C8A69.toInt())
            .setContentTitle(title)
            .setContentText(line)
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setCategory(Notification.CATEGORY_TRANSPORT)
            .addAction(action(R.drawable.ic_listen_previous, t.previous, ACTION_PREVIOUS, 1))
            .addAction(
                if (player.paused) action(R.drawable.ic_listen_play, t.resume, ACTION_TOGGLE, 2)
                else action(R.drawable.ic_listen_pause, t.pause, ACTION_TOGGLE, 2),
            )
            .addAction(action(R.drawable.ic_listen_next, t.next, ACTION_NEXT, 3))
            .addAction(action(R.drawable.ic_listen_stop, t.stop, ACTION_STOP, 4))
            .setStyle(style)
            .build()
    }

    companion object {
        private const val CHANNEL = "listen"
        private const val ID = 4343
        private const val ACTION_TOGGLE = "com.koussa.islamicazkar.listen.TOGGLE"
        private const val ACTION_NEXT = "com.koussa.islamicazkar.listen.NEXT"
        private const val ACTION_PREVIOUS = "com.koussa.islamicazkar.listen.PREVIOUS"
        private const val ACTION_STOP = "com.koussa.islamicazkar.listen.STOP"

        /** Called when playing starts (the app is on screen, so it may start a foreground service). */
        fun start(ctx: Context) {
            runCatching { ContextCompat.startForegroundService(ctx, Intent(ctx, ListenService::class.java)) }
        }
    }
}
