import InventoryCore
import SwiftUI

struct ReviewView: View {
  @State private var model: ReviewModel
  @Environment(\.dismiss) private var dismiss
  let onDecided: () -> Void

  init(model: ReviewModel, onDecided: @escaping () -> Void) {
    _model = State(initialValue: model)
    self.onDecided = onDecided
  }

  var body: some View {
    NavigationStack {
      Form {
        if let error = model.error {
          Section {
            VStack(alignment: .leading, spacing: 4) {
              Text("Beslutningen ble ikke lagret").font(.headline)
              Text(error.message)
            }
          }
        }
        Section {
          detail("Avsender", model.item.sender ?? "Ukjent")
          detail("Emne", model.item.subject ?? "(Uten emne)")
          detail(
            "Mottatt",
            model.item.receivedAt?.formatted(.norwegian.day().month().year().hour().minute()) ?? "Ukjent")
          detail("Klassifisering", model.item.classificationSummary)
          if let rationale = model.item.rationale {
            detail("Begrunnelse", rationale)
          }
        }
        Section {
          Picker("Type ved godkjenning", selection: $model.approvedType) {
            ForEach(ApprovedType.allCases) { Text($0.label).tag($0) }
          }
          TextField("Notat (valgfritt)", text: $model.note, axis: .vertical)
            .lineLimit(2...6)
        }
      }
      .disabled(model.isSubmitting)
      .navigationTitle("Vurder e-post")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .cancellationAction) {
          Button("Lukk") { dismiss() }
            .disabled(model.isSubmitting)
        }
        ToolbarItemGroup(placement: .bottomBar) {
          decisionButton("Avvis", .rejected)
            .tint(.red)
          Spacer()
          decisionButton("Senere", .deferred)
          Spacer()
          decisionButton("Godkjenn", .approved)
            .fontWeight(.semibold)
        }
      }
    }
    .interactiveDismissDisabled(model.isSubmitting)
  }

  private func detail(_ label: String, _ value: String) -> some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(label)
        .font(.subheadline)
        .foregroundStyle(.secondary)
      Text(value)
    }
    .accessibilityElement(children: .combine)
  }

  private func decisionButton(_ title: String, _ decision: ReviewDecision) -> some View {
    Button(title) {
      Task {
        if await model.submit(decision) {
          onDecided()
        } else if let error = model.error {
          AccessibilityNotification.Announcement("Beslutningen ble ikke lagret. \(error.message)").post()
        }
      }
    }
    .disabled(model.isSubmitting)
  }
}
