import SwiftUI

@main
struct PersonalInventoryApp: App {
  private let environment = AppEnvironment.current

  var body: some Scene {
    WindowGroup {
      if let environment {
        RootView(environment: environment)
      } else {
        ContentUnavailableView(
          "Konfigurer Supabase",
          systemImage: "gearshape",
          description: Text("Legg inn publishable key i ios/Local.xcconfig, og bygg appen på nytt."))
      }
    }
  }
}
