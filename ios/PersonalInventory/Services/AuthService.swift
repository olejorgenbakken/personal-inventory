import AuthenticationServices
import Foundation
import Supabase

enum SignInProvider {
  case google, github
}

struct Account: Equatable, Sendable {
  let id: String
  let email: String
}

protocol AuthService: Sendable {
  /// The signed-in account, or nil when signed out. Starts with the stored session.
  var accounts: AsyncStream<Account?> { get }
  func sendLink(to email: String) async throws
  func signIn(with provider: SignInProvider) async throws
  func completeSignIn(from url: URL) async throws
  func signOut() async throws
}

struct SupabaseAuthService: AuthService {
  private static let callback = URL(string: "party.lmfaole.inventory://auth-callback")

  let client: SupabaseClient

  var accounts: AsyncStream<Account?> {
    let changes = client.auth.authStateChanges
    return AsyncStream { continuation in
      let task = Task {
        for await (_, session) in changes {
          continuation.yield(
            session.map { Account(id: $0.user.id.uuidString, email: $0.user.email ?? "") })
        }
        continuation.finish()
      }
      continuation.onTermination = { _ in task.cancel() }
    }
  }

  func sendLink(to email: String) async throws {
    try await client.auth.signInWithOTP(email: email, redirectTo: Self.callback, shouldCreateUser: false)
  }

  /// Returns normally when the user dismisses the login window.
  func signIn(with provider: SignInProvider) async throws {
    do {
      _ = try await client.auth.signInWithOAuth(
        provider: provider == .google ? .google : .github, redirectTo: Self.callback)
    } catch let error as ASWebAuthenticationSessionError where error.code == .canceledLogin {
      return
    }
  }

  func completeSignIn(from url: URL) async throws {
    _ = try await client.auth.session(from: url)
  }

  /// Local scope keeps the web session signed in.
  func signOut() async throws {
    try await client.auth.signOut(scope: .local)
  }
}
