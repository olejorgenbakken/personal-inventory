import InventoryCore
import SwiftUI

struct QueueView: View {
  private struct Query: Equatable {
    let filter: QueueFilter
    let search: String
  }

  @Bindable var model: QueueModel
  let service: any InventoryService
  let onDecision: () async -> Void
  @State private var selected: ReviewItem?
  @State private var loadedQuery: Query?

  private var query: Query { Query(filter: model.filter, search: model.search) }

  var body: some View {
    NavigationStack {
      List {
        if let error = model.error {
          ErrorSection(title: "Kan ikke hente gjennomgangskøen", error: error, retry: model.load)
        }
        Section {
          Picker("Filtrer køen", selection: $model.filter) {
            ForEach(QueueFilter.allCases) { Text($0.label).tag($0) }
          }
        } footer: {
          Text("Kun metadata vises, aldri e-postinnhold eller vedlegg.")
        }
        Section {
          results
        }
      }
      .navigationTitle("Unntak")
      .searchable(text: $model.search, prompt: "Søk avsender eller emne")
      // Unstructured so that a view update during the refresh cannot cancel the request.
      .refreshable { await Task { await model.load() }.value }
      .task(id: query) { await loadQuery() }
      .sheet(item: $selected) { item in
        ReviewView(model: ReviewModel(item: item, service: service)) {
          selected = nil
          Task {
            await model.load()
            await onDecision()
          }
        }
      }
    }
  }

  @ViewBuilder
  private var results: some View {
    ForEach(model.items) { item in
      Button {
        selected = item
      } label: {
        QueueRow(item: item)
      }
      .foregroundStyle(Color.primary)
    }
    if model.hasMore {
      Button("Vis flere") { Task { await model.loadMore() } }
        .disabled(model.isLoadingMore)
    }
    if model.items.isEmpty, model.error == nil {
      if model.hasLoaded {
        VStack(alignment: .leading, spacing: 4) {
          Text("Ingen treff").font(.headline)
          Text("Det er ingen elementer i dette filteret.")
        }
      } else {
        ProgressView("Laster køen")
          .frame(maxWidth: .infinity)
      }
    }
  }

  private func loadQuery() async {
    if let loadedQuery, loadedQuery.search != query.search {
      try? await Task.sleep(for: .milliseconds(300))
      if Task.isCancelled { return }
    }
    if loadedQuery != query { model.reset() }
    loadedQuery = query
    await model.load()
  }
}

private struct QueueRow: View {
  let item: ReviewItem

  var body: some View {
    VStack(alignment: .leading, spacing: 4) {
      Text(item.sender ?? "Ukjent avsender")
        .font(.headline)
      Text(item.subject ?? "(Uten emne)")
        .lineLimit(3)
      Text(details)
        .font(.subheadline)
        .foregroundStyle(.secondary)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .contentShape(.rect)
    .accessibilityElement(children: .combine)
  }

  private var details: String {
    [item.receivedAt?.formatted(.norwegian.day().month().year()), item.classificationSummary]
      .compactMap { $0 }
      .joined(separator: " · ")
  }
}

extension ReviewItem {
  var classificationSummary: String {
    let name = classification ?? "Uklassifisert"
    guard let confidence else { return name }
    return "\(name) · \(Int((confidence * 100).rounded())) % sikkerhet"
  }
}
