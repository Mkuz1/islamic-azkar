package com.koussa.islamicazkar.ui.glass

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class WeakTvTest {
    private fun gb(x: Double) = (x * 1024 * 1024 * 1024).toLong()
    private fun weak(tv: Boolean = true, lowRam: Boolean = false, gb: Double = 3.8, device: String = "tv", model: String = "TV") =
        WeakTv.isWeak(tv, lowRam, gb(gb), device, model)

    @Test fun smallMemoryTvsAreWeak() {
        assertTrue(weak(gb = 0.95))
        assertTrue(weak(gb = 1.4))
        assertTrue(weak(gb = 1.9))
        assertTrue(weak(lowRam = true))
    }

    @Test fun theReviewersTvIsWeakWhateverItReports() {
        assertTrue(weak(device = "R10G"))
        assertTrue(weak(model = "R10G"))
        assertTrue(weak(gb = 0.0, device = "R10G"))
    }

    @Test fun strongTvsKeepTheGlass() {
        assertFalse(weak(gb = 2.8))
        assertFalse(weak(gb = 3.8))
        assertFalse(weak(gb = 0.0))
    }

    @Test fun phonesNeverChange() {
        assertFalse(weak(tv = false, lowRam = true, gb = 0.95))
        assertFalse(weak(tv = false, device = "R10G"))
    }
}
