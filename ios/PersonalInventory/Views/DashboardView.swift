import InventoryCore
import SwiftUI

struct DashboardView: View {
  let model: DashboardModel
  let account: Account
  let auth: any AuthService
  let showExceptions: () -> Void

  var body: some View {
    NavigationStack {
      List {
        if let error = model.error {
          ErrorSection(
            title: model.overview == nil ? "Kan ikke hente oversikten" : "Viser sist hentede tall",
            error: error, retry: model.load)
        }
        if let overview = model.overview {
          content(overview)
        } else if model.error == nil {
          if model.isLoading {
            ProgressView("Laster oversikten")
              .frame(maxWidth: .infinity)
          } else {
            Text("Ingen oversikt er tilgjengelig ennå.")
          }
        }
      }
      .navigationTitle("Oversikt")
      // Unstructured so that a view update during the refresh cannot cancel the request.
      .refreshable { await Task { await model.load() }.value }
      .toolbar {
        Menu {
          Section(account.email) {
            Button("Logg ut", role: .destructive) { Task { try? await auth.signOut() } }
          }
        } label: {
          Label("Konto", systemImage: "person.crop.circle")
        }
      }
    }
  }

  @ViewBuilder
  private func content(_ overview: DashboardOverview) -> some View {
    Section("Trenger oppmerksomhet") {
      if let exceptions = overview.exceptions, exceptions > 0 {
        Text("\(exceptions) unntak venter på en beslutning.")
        Button("Se unntak", action: showExceptions)
      } else {
        Text("Ingenting krever deg akkurat nå.")
      }
    }
    Section("Inventar") {
      count("Kontoer", overview.accounts)
      count("Abonnementer", overview.subscriptions)
      count("Spill", overview.games)
      count("Strømming", overview.streaming)
      count("Konkurranser", overview.competitions)
    }
    Section("Siste bakgrunnsaktivitet") {
      if let activity = overview.recentActivity, !activity.isEmpty {
        ForEach(Array(activity.enumerated()), id: \.offset) { _, entry in
          VStack(alignment: .leading, spacing: 2) {
            Text(entry.label)
            if let date = entry.at {
              Text(date, format: .norwegian.day().month().hour().minute())
                .font(.subheadline)
                .foregroundStyle(.secondary)
            }
          }
          .accessibilityElement(children: .combine)
        }
      } else {
        Text("Ingen aktivitet rapportert ennå.")
      }
    }
  }

  private func count(_ label: String, _ value: Int?) -> some View {
    LabeledContent(label) {
      Text(value.map(String.init) ?? "Ukjent")
        .monospacedDigit()
        .foregroundStyle(Color.primary)
    }
  }
}

extension FormatStyle where Self == Date.FormatStyle {
  static var norwegian: Date.FormatStyle {
    Date.FormatStyle(locale: Locale(identifier: "nb_NO"))
  }
}
