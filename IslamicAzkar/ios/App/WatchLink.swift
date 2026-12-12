#if os(iOS) && canImport(WatchConnectivity)
import Foundation
import WatchConnectivity

/// Gives the Apple Watch app this iPhone's sync code, so the watch joins the same record (azkar and
/// tasbih) without typing the code. Sent again whenever sync is turned on, changed or linked here.
final class WatchLink: NSObject, WCSessionDelegate {
    static let shared = WatchLink()
    private var observer: NSObjectProtocol?

    func start() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
        observer = NotificationCenter.default.addObserver(forName: AzkarSync.changed, object: nil, queue: .main) { [weak self] _ in
            self?.send()
        }
    }

    private func send() {
        let s = WCSession.default
        guard s.activationState == .activated, s.isPaired, s.isWatchAppInstalled, let code = AzkarSync.code else { return }
        try? s.updateApplicationContext(["sync_code": code])
    }

    func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) {
        DispatchQueue.main.async { self.send() }
    }
    func sessionWatchStateDidChange(_ session: WCSession) { DispatchQueue.main.async { self.send() } }
    func sessionDidBecomeInactive(_ session: WCSession) {}
    func sessionDidDeactivate(_ session: WCSession) { WCSession.default.activate() }
}
#endif
