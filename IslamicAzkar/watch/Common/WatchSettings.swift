import Foundation
import Security

/// What the complications need from the app (place, method, Hanafi Asr, language), shared through the
/// keychain group in the entitlements: the default access group is the first one listed there, so both
/// the app and the complications read and write the same item.
struct WatchSettings: Codable, Equatable {
    var nameAr = "", name = "", lat = 0.0, lng = 0.0, tz = ""
    var hasPlace = false
    var method = CalcMethod.dubai.rawValue
    var hanafi = false
    var lang = Lang.ar.rawValue
    // For the azkar and tasbih complications: today's state (the day it was written for).
    var day = ""
    var done: [String] = []
    var streaks: [String: Int] = [:]
    var tasbihToday = 0
    var tasbihPhrase = 0

    init() {}

    /// Older saves lack the newer fields: missing ones take their defaults.
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        func v<T: Decodable>(_ k: CodingKeys, _ d: T) -> T { (try? c.decodeIfPresent(T.self, forKey: k)) ?? d }
        nameAr = v(.nameAr, ""); name = v(.name, ""); lat = v(.lat, 0); lng = v(.lng, 0); tz = v(.tz, "")
        hasPlace = v(.hasPlace, false); method = v(.method, CalcMethod.dubai.rawValue); hanafi = v(.hanafi, false)
        lang = v(.lang, Lang.ar.rawValue); day = v(.day, ""); done = v(.done, []); streaks = v(.streaks, [:])
        tasbihToday = v(.tasbihToday, 0); tasbihPhrase = v(.tasbihPhrase, 0)
    }

    var place: Place? { hasPlace ? Place(nameAr: nameAr, name: name, lat: lat, lng: lng, tz: tz) : nil }

    private static let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword,
                                               kSecAttrService as String: "com.koussa.IslamicAzkar.watch",
                                               kSecAttrAccount as String: "settings"]

    static func load() -> WatchSettings? {
        var q = query
        q[kSecReturnData as String] = true
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
        return try? JSONDecoder().decode(WatchSettings.self, from: data)
    }

    func save() {
        guard let data = try? JSONEncoder().encode(self) else { return }
        let q = Self.query
        let attrs: [String: Any] = [kSecValueData as String: data,
                                    kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        if SecItemUpdate(q as CFDictionary, attrs as CFDictionary) == errSecItemNotFound {
            SecItemAdd(q.merging(attrs) { $1 } as CFDictionary, nil)
        }
    }
}
