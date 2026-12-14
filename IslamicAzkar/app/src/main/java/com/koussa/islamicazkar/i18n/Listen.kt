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
    val download: String,
    val downloadHint: String,
    val downloading: String,
    val downloaded: String,
    val cancel: String,
    val remove: String,
    val downloadFailed: String,
    /** The notification channel of the player (shown in the system settings). */
    val channel: String,
)

private val LISTEN_AR = ListenTexts(
    listen = "استمع",
    listenThis = "استمع لهذا الذكر",
    listenAll = "تشغيل الكل",
    pause = "إيقاف مؤقت",
    resume = "متابعة",
    stop = "إيقاف",
    previous = "السابق",
    next = "التالي",
    noVoice = "لا يوجد صوت لهذه اللغة على هذا الجهاز",
    installVoice = "تثبيت الصوت",
    download = "تنزيل صوت الأذكار",
    downloadHint = "للاستماع إلى كل الأذكار دون إنترنت",
    downloading = "جارٍ التنزيل",
    downloaded = "تم التنزيل، الاستماع يعمل دون إنترنت",
    cancel = "إلغاء",
    remove = "حذف الملفات",
    downloadFailed = "تعذّر تنزيل بعض الملفات، حاول مرة أخرى",
    channel = "الاستماع إلى الأذكار",
)

private val LISTEN_EN = ListenTexts(
    listen = "Listen",
    listenThis = "Listen to this dhikr",
    listenAll = "Play all",
    pause = "Pause",
    resume = "Resume",
    stop = "Stop",
    previous = "Previous",
    next = "Next",
    noVoice = "No voice for this language on this device",
    installVoice = "Install voice",
    download = "Download azkar audio",
    downloadHint = "Listen to all the azkar without internet",
    downloading = "Downloading",
    downloaded = "Downloaded: listening works offline",
    cancel = "Cancel",
    remove = "Remove downloads",
    downloadFailed = "Some files couldn't be downloaded. Try again.",
    channel = "Listening to the azkar",
)

private val LISTEN_FR = ListenTexts(
    listen = "Écouter",
    listenThis = "Écouter ce dhikr",
    listenAll = "Tout lire",
    pause = "Pause",
    resume = "Reprendre",
    stop = "Arrêter",
    previous = "Précédent",
    next = "Suivant",
    noVoice = "Aucune voix pour cette langue sur cet appareil",
    installVoice = "Installer la voix",
    download = "Télécharger l'audio des azkar",
    downloadHint = "Écouter tous les azkar sans internet",
    downloading = "Téléchargement",
    downloaded = "Téléchargé : l'écoute fonctionne hors ligne",
    cancel = "Annuler",
    remove = "Supprimer les fichiers",
    downloadFailed = "Certains fichiers n'ont pas pu être téléchargés. Réessayez.",
    channel = "Écoute des azkar",
)

fun listenTexts(lang: Lang): ListenTexts = when (lang) { Lang.AR -> LISTEN_AR; Lang.EN -> LISTEN_EN; Lang.FR -> LISTEN_FR }
