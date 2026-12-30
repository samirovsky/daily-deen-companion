/// A phrase of remembrance and how often to repeat it.
struct Dhikr: Identifiable, Equatable {
    let id: String
    let arabic: String
    let label: String
    let target: Int
}

extension Dhikr {
    /// Mirrors TASBEEH_PRESETS in src/lib/content.ts; tests/unit/app-clip.test.ts keeps the two in step.
    static let all = [
        Dhikr(id: "subhanallah", arabic: "سُبْحَانَ اللَّهِ", label: "SubhanAllah", target: 33),
        Dhikr(id: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", label: "Alhamdulillah", target: 33),
        Dhikr(id: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ", label: "Allahu Akbar", target: 34),
        Dhikr(id: "istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ", label: "Istighfar", target: 100),
        Dhikr(id: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", label: "Salawat", target: 100),
        Dhikr(id: "lailaha", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", label: "La ilaha illa Allah", target: 100),
        Dhikr(id: "tahlil", arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", label: "Tahlil", target: 100),
        Dhikr(id: "hawqala", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", label: "Hawqala", target: 33),
        Dhikr(id: "subhan_azim", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ", label: "SubhanAllah wa bihamdihi", target: 100),
    ]
}
