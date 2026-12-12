package com.koussa.islamicazkar.i18n

import com.koussa.islamicazkar.data.Lang

/** Texts for listening to the azkar read aloud (text-to-speech) in the reader. */
class ListenTexts(
    val listen: String,
    val listenThis: String,
    val listenAll: String,
    val pause: String,
    val resume: String,
    val stop: String,
    val previous: String,
    val next: String,
    val noVoice: String,
    val installVoice: String,
)

private val LISTEN_AR = ListenTexts(
    listen = "استمع",
    listenThis = "استمع لهذا الذكر",
    listenAll = "استمع للكل",
    pause = "إيقاف مؤقت",
    resume = "متابعة",
    stop = "إيقاف",
    previous = "السابق",
    next = "التالي",
    noVoice = "لا يوجد صوت لهذه اللغة على هذا الجهاز",
    installVoice = "تثبيت الصوت",
)

private val LISTEN_EN = ListenTexts(
    listen = "Listen",
    listenThis = "Listen to this dhikr",
    listenAll = "Listen to all",
    pause = "Pause",
    resume = "Resume",
    stop = "Stop",
    previous = "Previous",
    next = "Next",
    noVoice = "No voice for this language on this device",
    installVoice = "Install voice",
)

private val LISTEN_FR = ListenTexts(
    listen = "Écouter",
    listenThis = "Écouter ce dhikr",
    listenAll = "Tout écouter",
    pause = "Pause",
    resume = "Reprendre",
    stop = "Arrêter",
    previous = "Précédent",
    next = "Suivant",
    noVoice = "Aucune voix pour cette langue sur cet appareil",
    installVoice = "Installer la voix",
)

fun listenTexts(lang: Lang): ListenTexts = when (lang) { Lang.AR -> LISTEN_AR; Lang.EN -> LISTEN_EN; Lang.FR -> LISTEN_FR }
