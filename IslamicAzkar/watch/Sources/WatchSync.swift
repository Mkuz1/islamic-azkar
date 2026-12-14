import Foundation
import WatchConnectivity

/// Receives the iPhone app's sync code (WatchLink on the iPhone), so the watch joins the same record
/// without typing it. The watch can also be linked by typing the code in Settings.
final class WatchSync: NSObject, WCSessionDelegate {
    static let shared = WatchSync()

    func start() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func take(_ context: [String: Any]) {
        guard let code = context["sync_code"] as? String, code.count == 12, code != AzkarSync.code,
              code != SharedStore.defaults.string(forKey: WatchModel.Keys.syncDeclined) else { return }
        Task { try? await AzkarSync.link(code) }
    }

    func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) {
        take(session.receivedApplicationContext)
        DispatchQueue.main.async { self.sendTasbih() }
    }

    func session(_ session: WCSession, didReceiveApplicationContext context: [String: Any]) { take(context) }

    /// Hands the iPhone this watch's tasbih counts (no sync code needed); the newest replaces any not
    /// yet delivered, and it arrives when the iPhone app next runs.
    func sendTasbih() {
        let s = WCSession.default
        guard WCSession.isSupported(), s.activationState == .activated else { return }
        try? s.updateApplicationContext(["tasbih": TasbihHistory.ownByDay(), "tasbih_device": AzkarSync.device])
    }
}
