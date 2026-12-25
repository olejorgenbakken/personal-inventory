import Foundation
import InventoryCore
import Supabase

struct SupabaseInventoryService: InventoryService {
  let client: SupabaseClient

  func overview() async throws -> DashboardOverview? {
    try await mappingErrors {
      let data = try await client.rpc("dashboard_overview").execute().data
      return try JSONDecoder().decode([DashboardOverview].self, from: data).first
    }
  }

  func reviewQueue(_ request: ReviewQueueRequest) async throws -> [ReviewItem] {
    try await mappingErrors {
      let data = try await client.rpc("review_gmail_queue", params: request).execute().data
      return try JSONDecoder().decode([ReviewItem].self, from: data)
    }
  }

  func decide(_ request: ReviewDecisionRequest) async throws {
    try await mappingErrors {
      _ = try await client.rpc("decide_gmail_review", params: request).execute()
    }
  }

  private func mappingErrors<Value>(_ operation: () async throws -> Value) async throws -> Value {
    do {
      return try await operation()
    } catch {
      throw InventoryError(supabase: error)
    }
  }
}

extension InventoryError {
  /// Reduces backend errors to actionable categories without exposing internals.
  init(supabase error: any Error) {
    if error is URLError {
      self = .offline
    } else if let code = (error as? PostgrestError)?.code, ["42501", "PGRST301", "PGRST303"].contains(code) {
      self = .unauthorized
    } else {
      self = .unavailable
    }
  }
}
