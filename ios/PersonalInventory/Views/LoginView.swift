import InventoryCore
import SwiftUI

struct LoginView: View {
  let auth: any AuthService
  @State private var email = ""
  @State private var linkSent = false
  @State private var isWorking = false
  @State private var errorMessage: String?

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 24) {
        VStack(alignment: .leading, spacing: 8) {
          Text("Alt ditt, samlet.")
            .font(.largeTitle.bold())
            .accessibilityAddTraits(.isHeader)
          Text("Inventaret oppdateres i bakgrunnen. Du varsles bare om unntak.")
        }

        if linkSent {
          VStack(alignment: .leading, spacing: 4) {
            Text("Innloggingslenke sendt")
              .font(.headline)
            Text("Åpne lenken i e-posten på denne iPhonen.")
            Button("Bruk en annen adresse") { linkSent = false }
              .frame(minHeight: 44)
          }
        } else {
          emailForm
        }

        VStack(spacing: 8) {
          providerButton("Fortsett med Google", provider: .google)
          providerButton("Fortsett med GitHub", provider: .github)
        }

        if let errorMessage {
          Text(errorMessage)
            .foregroundStyle(.red)
        }
      }
      .frame(maxWidth: 480, alignment: .leading)
      .frame(maxWidth: .infinity)
      .padding(24)
    }
    .scrollDismissesKeyboard(.interactively)
  }

  private var emailForm: some View {
    VStack(alignment: .leading, spacing: 8) {
      Text("E-postadresse")
        .accessibilityHidden(true)
      TextField("E-postadresse", text: $email, prompt: Text(verbatim: "deg@eksempel.no"))
        .accessibilityLabel("E-postadresse")
        .textContentType(.emailAddress)
        .keyboardType(.emailAddress)
        .textInputAutocapitalization(.never)
        .autocorrectionDisabled()
        .submitLabel(.send)
        .onSubmit(sendLink)
        .padding(.horizontal, 12)
        .frame(minHeight: 48)
        .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 8))
      Button(action: sendLink) {
        Text("Send innloggingslenke")
          .foregroundStyle(Color(.systemBackground))
          .frame(maxWidth: .infinity, minHeight: 32)
      }
      .buttonStyle(.borderedProminent)
      .tint(.primary)
      .disabled(isWorking || trimmedEmail.isEmpty)
    }
  }

  private var trimmedEmail: String {
    email.trimmingCharacters(in: .whitespacesAndNewlines)
  }

  private func providerButton(_ title: String, provider: SignInProvider) -> some View {
    Button {
      perform { try await auth.signIn(with: provider) }
    } label: {
      Text(title)
        .frame(maxWidth: .infinity, minHeight: 32)
    }
    .buttonStyle(.bordered)
    .tint(.primary)
    .disabled(isWorking)
  }

  private func sendLink() {
    guard !trimmedEmail.isEmpty else { return }
    perform {
      try await auth.sendLink(to: trimmedEmail)
      linkSent = true
      AccessibilityNotification.Announcement("Innloggingslenke sendt").post()
    }
  }

  private func perform(_ action: @escaping @MainActor () async throws -> Void) {
    guard !isWorking else { return }
    isWorking = true
    errorMessage = nil
    Task {
      defer { isWorking = false }
      do {
        try await action()
      } catch {
        let message =
          error is URLError
          ? InventoryError.offline.message
          : "Kunne ikke logge inn. Kontroller at kontoen har tilgang, og prøv igjen."
        errorMessage = message
        AccessibilityNotification.Announcement(message).post()
      }
    }
  }
}
