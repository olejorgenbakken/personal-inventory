import Foundation
import Testing

@testable import InventoryCore

private func json(_ value: some Encodable) throws -> String {
  let encoder = JSONEncoder()
  encoder.outputFormatting = .sortedKeys
  return String(decoding: try encoder.encode(value), as: UTF8.self)
}

@Test func queueRequestSendsBlankSearchAsNull() throws {
  let request = ReviewQueueRequest(filter: .pending, search: "  ", offset: 50)
  #expect(try json(request) == #"{"p_limit":50,"p_offset":50,"p_search":null,"p_status":"pending"}"#)
}

@Test func onlyApprovalsCarryAType() throws {
  let rejected = ReviewDecisionRequest(inboxID: "a", decision: .rejected, approvedType: .ticket, note: "")
  #expect(
    try json(rejected) == #"{"p_approved_type":null,"p_decision":"rejected","p_inbox_id":"a","p_note":null}"#)

  let approved = ReviewDecisionRequest(inboxID: "a", decision: .approved, approvedType: .ticket, note: " ok ")
  #expect(
    try json(approved) == #"{"p_approved_type":"ticket","p_decision":"approved","p_inbox_id":"a","p_note":"ok"}"#)
}

@Test func decodesNullsUnknownTypesAndPostgresTimestamps() throws {
  let data = Data(
    #"""
    [{"inbox_id":"a","sender":null,"subject":null,"received_at":"2026-12-20T10:00:00.123456+00:00",
      "classification":null,"confidence":null,"rationale":null,"decision":null,"approved_type":"future"},
     {"inbox_id":"b","received_at":"2026-12-20T11:00:00+01:00","confidence":0.9,"approved_type":"ticket"}]
    """#.utf8)
  let items = try JSONDecoder().decode([ReviewItem].self, from: data)
  #expect(items[0].receivedAt == items[1].receivedAt)
  #expect(items[0].receivedAt != nil)
  #expect(items.map(\.approvedType) == [nil, .ticket])
}
