import SwiftUI

struct RootView: View {
  private enum Phase: Equatable {
    case checking, signedOut
    case signedIn(Account)
  }

  let environment: AppEnvironment
  @State private var phase = Phase.checking
  @State private var linkFailed = false

  var body: some View {
    Group {
      switch phase {
      case .checking:
        ProgressView("Laster")
      case .signedOut:
        LoginView(auth: environment.auth)
      case .signedIn(let account):
        MainView(environment: environment, account: account)
          .id(account.id)
      }
    }
    .task {
      for await account in environment.auth.accounts {
        phase = account.map(Phase.signedIn) ?? .signedOut
      }
    }
    .onOpenURL { url in
      Task {
        do {
          try await environment.auth.completeSignIn(from: url)
        } catch {
          linkFailed = true
        }
      }
    }
    .alert("Innloggingslenken virket ikke", isPresented: $linkFailed) {
      Button("OK") {}
    } message: {
      Text("Den kan være brukt, utløpt eller bestilt på en annen enhet. Be om en ny lenke her i appen.")
    }
  }
}
