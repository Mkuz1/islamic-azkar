import java.util.Properties

plugins {
    id("com.android.application") version "8.13.2"
    id("org.jetbrains.kotlin.android") version "2.2.21"
    id("org.jetbrains.kotlin.plugin.compose") version "2.2.21"
    id("io.github.takahirom.roborazzi") version "1.52.0"
}

// The phone app's files that the watch compiles as they are: azkar data, prayer times, location and texts.
// Copied into build/ before each compile, so a change on the phone side reaches the watch automatically.
val phoneSrc = file("../app/src/main/java/com/koussa/islamicazkar")
val sharedDir = layout.buildDirectory.dir("generated/shared/java")
val sharedAssets = layout.buildDirectory.dir("generated/shared/assets")
val syncShared by tasks.registering(Sync::class) {
    from(phoneSrc) {
        include("data/Azkar.kt", "data/Prayer.kt", "data/Locator.kt", "data/Settings.kt", "i18n/Strings.kt", "i18n/More.kt")
        into("com/koussa/islamicazkar")
    }
    into(sharedDir)
}
val syncAssets by tasks.registering(Sync::class) {
    from("../app/src/main/assets") { include("azkar.json") }
    into(sharedAssets)
}

android {
    // Same application id as the phone app: Google Play lists the watch app on the same store page.
    namespace = "com.koussa.islamicazkar"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.koussa.islamicazkar"
        minSdk = 30          // Wear OS 3 and newer
        targetSdk = 36
        // Play needs a different version code from the phone bundle; 1_000_000 + the phone's code keeps them apart.
        versionCode = 1_000_031
        versionName = "1.0.31"
    }

    val uploadProps = Properties().apply {
        val f = rootProject.file("../../upload-key/keystore.properties")
        if (f.exists()) f.inputStream().use { load(it) }
    }
    signingConfigs {
        if (uploadProps.getProperty("storeFile") != null) {
            create("upload") {
                storeFile = file(uploadProps.getProperty("storeFile"))
                storePassword = uploadProps.getProperty("storePassword")
                keyAlias = uploadProps.getProperty("keyAlias")
                keyPassword = uploadProps.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.findByName("upload") ?: signingConfigs.getByName("debug")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
    sourceSets["main"].java.srcDir(sharedDir)
    sourceSets["main"].assets.srcDir(sharedAssets)

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures { compose = true }
    testOptions { unitTests { isIncludeAndroidResources = true } }
    packaging { resources { excludes += "/META-INF/{AL2.0,LGPL2.1}" } }
}

kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }

tasks.named("preBuild") { dependsOn(syncShared, syncAssets) }

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.10.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.wear.compose:compose-material3:1.5.6")
    implementation("androidx.wear.compose:compose-foundation:1.5.6")
    implementation("androidx.wear.compose:compose-navigation:1.5.6")
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // Tile and watch-face complication
    implementation("androidx.wear.tiles:tiles:1.5.0")
    implementation("androidx.wear.protolayout:protolayout:1.3.0")
    implementation("androidx.wear.protolayout:protolayout-material3:1.3.0")
    implementation("androidx.wear.protolayout:protolayout-expression:1.3.0")
    implementation("androidx.wear.watchface:watchface-complications-data-source-ktx:1.2.1")
    implementation("com.google.guava:guava:33.3.1-android")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.16")
    testImplementation("io.github.takahirom.roborazzi:roborazzi:1.52.0")
    testImplementation("io.github.takahirom.roborazzi:roborazzi-compose:1.52.0")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("androidx.wear.tiles:tiles-testing:1.5.0")
    debugImplementation("androidx.wear.tiles:tiles-renderer:1.5.0")   // draws the tile in WearTest
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.9.0")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
