import SwiftUI
import UserNotifications
import WatchKit

/// Islamic Azkar for Apple Watch (watch only): prayer times (Dubai · Dulook DXB by default), the
/// morning, evening and before-sleep azkar with a tap counter, and reminders tied to the prayer times.
@main
struct IslamicAzkarWatchApp: App {
    @WKApplicationDelegateAdaptor private var delegate: WatchDelegate
    @State private var model = WatchModel()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            WatchRootView()
                .environment(model)
                .environment(\.layoutDirection, model.lang.isRTL ? .rightToLeft : .leftToRight)
                .environment(\.locale, model.lang.locale)
                .tint(Brand.mushafGold)
                .onOpenURL { model.handle($0) }
                .task {
                    delegate.model = model
                    WatchSync.shared.start()
                    model.syncNow()
                    await Reminders.schedule(model)
                    WatchDelegate.scheduleRefresh()
                }
        }
        .onChange(of: phase) { _, p in
            if p == .active { model.share(); model.syncNow(); Task { await Reminders.schedule(model) } }
            // Leaving the app (wrist down): send the tasbih counts now, not after the pause the
            // counting waits for, which the app doesn't live to see.
            if p == .background || p == .inactive {
                WatchSync.shared.sendTasbih()
                ProcessInfo.processInfo.performExpiringActivity(withReason: "sync") { expired in
                    guard !expired else { return }
                    let done = DispatchSemaphore(value: 0)
                    Task { await AzkarSync.syncNow(); done.signal() }
                    _ = done.wait(timeout: .now() + 20)
                }
            }
        }
        .backgroundTask(.appRefresh(WatchDelegate.refreshID)) {
            WatchSync.shared.sendTasbih()
            await AzkarSync.syncNow()
            await Reminders.schedule(model)
            await WatchDelegate.scheduleRefresh()
        }
    }
}

/// Opens the reading of a reminder that was tapped; schedules the daily refresh of the reminders.
final class WatchDelegate: NSObject, WKApplicationDelegate, UNUserNotificationCenterDelegate {
    static let refreshID = "reminders"
    weak var model: WatchModel?

    func applicationDidFinishLaunching() {
        UNUserNotificationCenter.current().delegate = self
    }

    @MainActor static func scheduleRefresh() {
        let date = Calendar.current.date(byAdding: .hour, value: 12, to: .now) ?? .now
        WKApplication.shared().scheduleBackgroundRefresh(withPreferredDate: date, userInfo: refreshID as NSString) { _ in }
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .sound, .list]
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        guard let key = response.notification.request.content.userInfo["reading"] as? String, let r = Reading(key: key) else { return }
        await MainActor.run { model?.open(r) }
    }
}

/// Five pages, scrolled with the Digital Crown: Now, Today's times, the azkar, the tasbih and Settings.
struct WatchRootView: View {
    @Environment(WatchModel.self) private var model

    var body: some View {
        if let ci = UserDefaults.standard.string(forKey: "ciScreen"), ci.hasPrefix("faces"), let n = Int(ci.dropFirst(5)) {
            FaceGallery(screen: n, lang: model.lang)
        } else {
            pages
        }
    }

    private var pages: some View {
        @Bindable var m = model
        return NavigationStack(path: $m.path) {
            TabView(selection: $m.page) {
                NowPage().tag(0)
                TimesPage().tag(1)
                AzkarPage().tag(2)
                TasbihPage().tag(3)
                SettingsPage().tag(4)
            }
            .tabViewStyle(.verticalPage)
            .navigationDestination(for: Reading.self) { ReaderView(reading: $0) }
        }
    }
}
