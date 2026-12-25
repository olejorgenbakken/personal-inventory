import Foundation
import InventoryCore
import Supabase

struct AppEnvironment {
  let auth: any AuthService
  let inventory: any InventoryService

  /// Nil when the build has no Supabase configuration.
  static var current: AppEnvironment? {
    #if DEBUG
      if let fixtures = AppEnvironment.fixtures(arguments: ProcessInfo.processInfo.arguments) { return fixtures }
    #endif
    let info = Bundle.main.infoDictionary ?? [:]
    guard
      let host = info["SupabaseHost"] as? String, !host.isEmpty,
      let key = info["SupabasePublishableKey"] as? String, !key.isEmpty,
      let url = URL(string: "https://\(host)")
    else { return nil }
    let client = SupabaseClient(supabaseURL: url, supabaseKey: key)
    return AppEnvironment(
      auth: SupabaseAuthService(client: client), inventory: SupabaseInventoryService(client: client))
  }
}
