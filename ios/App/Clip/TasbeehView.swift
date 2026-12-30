import StoreKit
import SwiftUI

struct TasbeehView: View {
    @ObservedObject var counter: TasbeehCounter
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isOfferingApp = false

    var body: some View {
        VStack(spacing: 24) {
            picker
            countButton
            footer
        }
        .padding(24)
        .frame(maxWidth: 560, maxHeight: .infinity)
        .frame(maxWidth: .infinity)
        .background(Color.ground.ignoresSafeArea())
        .appStoreOverlay(isPresented: $isOfferingApp) {
            SKOverlay.AppClipConfiguration(position: .bottom)
        }
    }

    private var picker: some View {
        Menu {
            ForEach(Dhikr.all) { dhikr in
                Button(dhikr.label) { counter.select(dhikr) }
            }
        } label: {
            Label(counter.dhikr.label, systemImage: "chevron.up.chevron.down")
                .font(.headline)
                .foregroundColor(.gold)
                .frame(minHeight: 44)
        }
    }

    private var countButton: some View {
        Button(action: count) {
            VStack(spacing: 20) {
                Text(counter.dhikr.arabic)
                    .font(.system(size: 30, weight: .medium))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.5)
                    .environment(\.layoutDirection, .rightToLeft)
                ring
                Text("Tap anywhere to count")
                    .font(.subheadline)
                    .opacity(0.8)
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(counter.dhikr.label))
        .accessibilityValue(Text("\(counter.count) of \(counter.dhikr.target)"))
        .accessibilityHint(Text("Tap anywhere to count"))
        .accessibilityAddTraits(.isButton)
    }

    private var ring: some View {
        ZStack {
            Circle().stroke(Color.white.opacity(0.15), lineWidth: 12)
            Circle()
                .trim(from: 0, to: counter.progress)
                .stroke(Color.gold, style: StrokeStyle(lineWidth: 12, lineCap: .round))
                .rotationEffect(.degrees(-90))
                // Mirroring would move the start of the ring to the bottom in right-to-left languages.
                .environment(\.layoutDirection, .leftToRight)
                .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: counter.progress)
            VStack(spacing: 4) {
                Text(verbatim: "\(counter.count)")
                    .font(.system(size: 64, weight: .semibold, design: .rounded))
                    .monospacedDigit()
                    .minimumScaleFactor(0.5)
                Text("of \(counter.dhikr.target)").opacity(0.8)
            }
            .padding(24)
        }
        .frame(maxWidth: 240, maxHeight: 240)
    }

    private var footer: some View {
        HStack {
            Button("Reset", action: counter.reset)
            Spacer()
            Button("Get the full app") { isOfferingApp = true }
        }
        .font(.subheadline.weight(.semibold))
        .foregroundColor(.gold)
        .frame(minHeight: 44)
    }

    private func count() {
        let wasComplete = counter.hasReachedTarget
        counter.increment()
        if counter.hasReachedTarget && !wasComplete {
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        } else {
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        }
    }
}

private extension Color {
    static let ground = Color(red: 0.08, green: 0.25, blue: 0.22)
    static let gold = Color(red: 0.93, green: 0.84, blue: 0.58)
}
