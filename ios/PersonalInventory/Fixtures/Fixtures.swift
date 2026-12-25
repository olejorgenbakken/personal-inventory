#if DEBUG
  import Foundation
  import InventoryCore

  extension AppEnvironment {
    /// Synthetic data for UI tests. Compiled out of release builds.
    static func fixtures(arguments: [String]) -> AppEnvironment? {
      guard arguments.contains("-fixtures") else { return nil }
      return AppEnvironment(
        auth: FixtureAuthService(signedIn: !arguments.contains("-signed-out")),
        inventory: FixtureInventoryService(failsDecisions: arguments.contains("-failing-decisions")))
    }
  }

  private struct FixtureAuthService: AuthService {
    let accounts: AsyncStream<Account?>
    private let continuation: AsyncStream<Account?>.Continuation

    init(signedIn: Bool) {
      (accounts, continuation) = AsyncStream.makeStream()
      continuation.yield(signedIn ? Account(id: "fixture", email: "owner@example.invalid") : nil)
    }

    func sendLink(to email: String) async throws {}
    func signIn(with provider: SignInProvider) async throws {}
    func completeSignIn(from url: URL) async throws {}
    func signOut() async throws { continuation.yield(nil) }
  }

  private actor FixtureInventoryService: InventoryService {
    private let failsDecisions: Bool
    private var isDecided = false

    init(failsDecisions: Bool) { self.failsDecisions = failsDecisions }

    func overview() async throws -> DashboardOverview? {
      try JSONDecoder().decode(
        DashboardOverview.self,
        from: Data(
          #"""
          {"accounts":383,"subscriptions":108,"games":152,"streaming":26,"competitions":79,
           "exceptions":\#(isDecided ? 0 : 1),
           "recent_activity":[{"label":"Gmail klassifisert","at":"2026-12-24T10:00:00+00:00"}]}
          """#.utf8))
    }

    func reviewQueue(_ request: ReviewQueueRequest) async throws -> [ReviewItem] {
      guard !isDecided, request.filter == .pending || request.filter == .all else { return [] }
      return try JSONDecoder().decode(
        [ReviewItem].self,
        from: Data(
          #"""
          [{"inbox_id":"1","sender":"fly@example.no",
            "subject":"Bookingbekreftelse med et langt emne som skal brytes riktig på små skjermer",
            "received_at":"2026-12-20T10:00:00+00:00","classification":"travel","confidence":0.55,
            "rationale":"Booking"}]
          """#.utf8))
    }

    func decide(_ request: ReviewDecisionRequest) async throws {
      if failsDecisions { throw InventoryError.offline }
      isDecided = true
    }
  }
#endif
