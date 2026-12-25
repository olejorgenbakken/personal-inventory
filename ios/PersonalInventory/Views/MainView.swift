import InventoryCore
import SwiftUI

struct MainView: View {
  private enum Screen {
    case dashboard, exceptions
  }

  let environment: AppEnvironment
  let account: Account
  @Environment(\.scenePhase) private var scenePhase
  @State private var screen = Screen.dashboard
  @State private var dashboard: DashboardModel
  @State private var queue: QueueModel

  init(environment: AppEnvironment, account: Account) {
    self.environment = environment
    self.account = account
    _dashboard = State(initialValue: DashboardModel(service: environment.inventory))
    _queue = State(initialValue: QueueModel(service: environment.inventory))
  }

  var body: some View {
    TabView(selection: $screen) {
      DashboardView(
        model: dashboard, account: account, auth: environment.auth, showExceptions: { screen = .exceptions }
      )
      .tabItem { Label("Oversikt", systemImage: "square.grid.2x2") }
      .tag(Screen.dashboard)

      QueueView(model: queue, service: environment.inventory, onDecision: { await dashboard.load() })
        .tabItem { Label("Unntak", systemImage: "tray") }
        .badge(dashboard.overview?.exceptions ?? 0)
        .tag(Screen.exceptions)
    }
    .task { await dashboard.load() }
    .onChange(of: scenePhase) { _, phase in
      guard phase == .active, !dashboard.isLoading else { return }
      Task { await dashboard.load() }
    }
  }
}

struct ErrorSection: View {
  let title: String
  let error: InventoryError
  let retry: () async -> Void

  var body: some View {
    Section {
      VStack(alignment: .leading, spacing: 4) {
        Text(title).font(.headline)
        Text(error.message)
      }
      .accessibilityElement(children: .combine)
      Button("Prøv igjen") { Task { await retry() } }
    }
  }
}
