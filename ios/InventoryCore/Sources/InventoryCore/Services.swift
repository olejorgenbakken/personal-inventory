import Foundation

public enum InventoryError: Error, Equatable, Sendable {
  case offline, unauthorized, unavailable

  public var message: String {
    switch self {
    case .offline: "Du er frakoblet. Koble til nettet og prøv igjen."
    case .unauthorized: "Kontoen har ikke tilgang. Logg ut og inn igjen med riktig konto."
    case .unavailable: "Tjenesten svarer ikke som forventet. Prøv igjen om litt."
    }
  }
}

/// Server contracts are documented in docs/ARCHITECTURE.md. Implementations throw `InventoryError`.
public protocol InventoryService: Sendable {
  func overview() async throws -> DashboardOverview?
  func reviewQueue(_ request: ReviewQueueRequest) async throws -> [ReviewItem]
  func decide(_ request: ReviewDecisionRequest) async throws
}

/// PostgREST selects the function by its argument names, so optional arguments are sent as explicit nulls.
public struct ReviewQueueRequest: Encodable, Equatable, Sendable {
  public static let pageSize = 50

  public let filter: QueueFilter
  public let search: String?
  public let offset: Int

  public init(filter: QueueFilter, search: String, offset: Int) {
    self.filter = filter
    self.search = search.trimmedOrNil
    self.offset = offset
  }

  enum CodingKeys: String, CodingKey {
    case filter = "p_status"
    case search = "p_search"
    case limit = "p_limit"
    case offset = "p_offset"
  }

  public func encode(to encoder: Encoder) throws {
    var values = encoder.container(keyedBy: CodingKeys.self)
    try values.encode(filter, forKey: .filter)
    try values.encode(search, forKey: .search)
    try values.encode(Self.pageSize, forKey: .limit)
    try values.encode(offset, forKey: .offset)
  }
}

public struct ReviewDecisionRequest: Encodable, Equatable, Sendable {
  public let inboxID: String
  public let decision: ReviewDecision
  public let approvedType: ApprovedType?
  public let note: String?

  public init(inboxID: String, decision: ReviewDecision, approvedType: ApprovedType, note: String) {
    self.inboxID = inboxID
    self.decision = decision
    self.approvedType = decision == .approved ? approvedType : nil
    self.note = note.trimmedOrNil
  }

  enum CodingKeys: String, CodingKey {
    case inboxID = "p_inbox_id"
    case decision = "p_decision"
    case approvedType = "p_approved_type"
    case note = "p_note"
  }

  public func encode(to encoder: Encoder) throws {
    var values = encoder.container(keyedBy: CodingKeys.self)
    try values.encode(inboxID, forKey: .inboxID)
    try values.encode(decision, forKey: .decision)
    try values.encode(approvedType, forKey: .approvedType)
    try values.encode(note, forKey: .note)
  }
}

extension String {
  fileprivate var trimmedOrNil: String? {
    let trimmed = trimmingCharacters(in: .whitespacesAndNewlines)
    return trimmed.isEmpty ? nil : trimmed
  }
}
