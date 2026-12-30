import Foundation

/// Counts one dhikr at a time and keeps the day's counts on the device.
@MainActor
final class TasbeehCounter: ObservableObject {
    @Published private(set) var dhikr: Dhikr = .all[0]
    @Published private(set) var count = 0

    private let defaults: UserDefaults
    private let today: () -> Date

    init(defaults: UserDefaults = .standard, today: @escaping () -> Date = Date.init) {
        self.defaults = defaults
        self.today = today
        count = savedCount
    }

    var progress: Double {
        min(1, Double(count) / Double(dhikr.target))
    }

    var hasReachedTarget: Bool {
        count >= dhikr.target
    }

    func select(_ dhikr: Dhikr) {
        self.dhikr = dhikr
        count = savedCount
    }

    /// Opens the dhikr named by the `preset` parameter of an invocation URL.
    func open(_ url: URL?) {
        let preset = url
            .flatMap { URLComponents(url: $0, resolvingAgainstBaseURL: false) }?
            .queryItems?
            .first { $0.name == "preset" }?
            .value
        if let match = Dhikr.all.first(where: { $0.id == preset }) {
            select(match)
        }
    }

    func increment() {
        save(count + 1)
    }

    func reset() {
        save(0)
    }

    private func save(_ newCount: Int) {
        count = newCount
        defaults.set(newCount, forKey: storageKey)
    }

    private var savedCount: Int {
        defaults.integer(forKey: storageKey)
    }

    private var storageKey: String {
        let day = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: today())
        return "tasbeeh:\(day.year ?? 0)-\(day.month ?? 0)-\(day.day ?? 0):\(dhikr.id)"
    }
}
