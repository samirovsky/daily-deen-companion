import Capacitor
import UIKit

/// Opens a route of the web app for home-screen quick actions and App Clip links.
@MainActor
final class DeepLinkRouter {
    private static let pollInterval: UInt64 = 100_000_000
    private static let maximumPolls = 100

    private weak var bridge: CAPBridgeViewController?

    init(bridge: CAPBridgeViewController) {
        self.bridge = bridge
    }

    /// Quick actions carry their route in the item type, for example "route:/tasbeeh".
    func open(_ item: UIApplicationShortcutItem) {
        let prefix = "route:"
        guard item.type.hasPrefix(prefix) else { return }
        open(route: String(item.type.dropFirst(prefix.count)))
    }

    /// Once the full app is installed, iOS sends it every App Clip link, so it must offer the same counter.
    func open(_ activity: NSUserActivity) {
        guard activity.activityType == NSUserActivityTypeBrowsingWeb,
              let url = activity.webpageURL,
              url.host == "appclip.apple.com",
              let link = URLComponents(url: url, resolvingAgainstBaseURL: false)
        else { return }
        var route = URLComponents()
        route.path = "/tasbeeh"
        route.queryItems = link.queryItems?.filter { $0.name == "preset" }
        if route.queryItems?.isEmpty == true { route.queryItems = nil }
        open(route: route.string ?? "/tasbeeh")
    }

    /// Waits for the first page to finish loading: on a cold launch the web view is still starting.
    private func open(route: String) {
        Task {
            for _ in 0..<Self.maximumPolls {
                if let webView = bridge?.webView, !webView.isLoading, let current = webView.url {
                    guard let target = URL(string: route, relativeTo: current) else { return }
                    webView.load(URLRequest(url: target))
                    return
                }
                try? await Task.sleep(nanoseconds: Self.pollInterval)
            }
        }
    }
}
