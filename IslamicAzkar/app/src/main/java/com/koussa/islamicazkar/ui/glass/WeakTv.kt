package com.koussa.islamicazkar.ui.glass

import android.app.ActivityManager
import android.app.UiModeManager
import android.content.Context
import android.content.res.Configuration
import android.os.Build

/**
 * Weak TVs draw the glass panes without the live blur, which their graphics chip has to redo on
 * every remote press. Phones, tablets and stronger TVs keep it.
 */
object WeakTv {
    /** Sold as 2 GB or less: the system keeps some for itself, so a 2 GB TV reports a little under 2 GB. */
    private const val WEAK_MEMORY_BYTES = 2L * 1024 * 1024 * 1024

    /** TVs reported as heavy by their owners, whatever memory they report (Build.DEVICE / Build.MODEL). */
    private val KNOWN = setOf("R10G")

    /** Set once when the app opens, before anything is drawn. */
    var active = false
        private set

    fun init(ctx: Context) {
        val uiMode = ctx.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
        val am = ctx.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val memory = ActivityManager.MemoryInfo().also { am?.getMemoryInfo(it) }.totalMem
        active = isWeak(
            tv = uiMode?.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION,
            lowRam = am?.isLowRamDevice == true, memoryBytes = memory, device = Build.DEVICE, model = Build.MODEL,
        )
    }

    /** [memoryBytes] is 0 when unknown. */
    fun isWeak(tv: Boolean, lowRam: Boolean, memoryBytes: Long, device: String?, model: String?): Boolean =
        tv && (lowRam || memoryBytes in 1..WEAK_MEMORY_BYTES || KNOWN.any { it.equals(device, true) || it.equals(model, true) })
}
