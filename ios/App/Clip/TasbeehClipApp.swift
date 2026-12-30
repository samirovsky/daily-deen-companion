import SwiftUI

@main
struct TasbeehClipApp: App {
    @StateObject private var counter = TasbeehCounter()

    var body: some Scene {
        WindowGroup {
            TasbeehView(counter: counter)
                // The system may launch the clip without a URL; the first dhikr is shown in that case.
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    counter.open(activity.webpageURL)
                }
        }
    }
}
