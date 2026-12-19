// The Wear OS app is its own Gradle build, so it can use the newer Android and Kotlin tools that the
// Wear libraries need without changing the phone app's build (../app). It compiles the phone app's
// data and text files directly (see syncShared in build.gradle.kts), so the azkar, prayer times and
// translations stay one source.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "IslamicAzkarWear"
