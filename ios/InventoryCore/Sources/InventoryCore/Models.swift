import Foundation

public enum ReviewDecision: String, Encodable, Sendable {
  case approved, rejected, deferred
}

public enum ApprovedType: String, CaseIterable, Identifiable, Encodable, Sendable {
  case travel, ticket, subscription

  public var id: Self { self }

  public var label: String {
    switch self {
    case .travel: "Reise"
    case .ticket: "Billett"
    case .subscription: "Abonnement"
    }
  }
}

public enum QueueFilter: String, CaseIterable, Identifiable, Encodable, Sendable {
  case pending, approved, rejected, deferred, all

  public var id: Self { self }

  public var label: String {
    switch self {
    case .pending: "Til vurdering"
    case .approved: "Godkjent"
    case .rejected: "Avvist"
    case .deferred: "Senere"
    case .all: "Alle"
    }
  }
}

public struct ReviewItem: Decodable, Identifiable, Equatable, Sendable {
  public let id: String
  public let sender: String?
  public let subject: String?
  public let receivedAt: Date?
  public let classification: String?
  public let confidence: Double?
  public let rationale: String?
  public let approvedType: ApprovedType?

  enum CodingKeys: String, CodingKey {
    case id = "inbox_id"
    case sender, subject, classification, confidence, rationale
    case receivedAt = "received_at"
    case approvedType = "approved_type"
  }

  public init(from decoder: Decoder) throws {
    let values = try decoder.container(keyedBy: CodingKeys.self)
    id = try values.decode(String.self, forKey: .id)
    sender = try values.decodeIfPresent(String.self, forKey: .sender)
    subject = try values.decodeIfPresent(String.self, forKey: .subject)
    receivedAt = try values.decodeIfPresent(String.self, forKey: .receivedAt).flatMap(parseTimestamp)
    classification = try values.decodeIfPresent(String.self, forKey: .classification)
    confidence = try values.decodeIfPresent(Double.self, forKey: .confidence)
    rationale = try values.decodeIfPresent(String.self, forKey: .rationale)
    approvedType = try values.decodeIfPresent(String.self, forKey: .approvedType)
      .flatMap(ApprovedType.init(rawValue:))
  }
}

public struct DashboardActivity: Decodable, Equatable, Sendable {
  public let label: String
  public let at: Date?

  enum CodingKeys: String, CodingKey { case label, at }

  public init(from decoder: Decoder) throws {
    let values = try decoder.container(keyedBy: CodingKeys.self)
    label = try values.decode(String.self, forKey: .label)
    at = try values.decodeIfPresent(String.self, forKey: .at).flatMap(parseTimestamp)
  }
}

public struct DashboardOverview: Decodable, Equatable, Sendable {
  public let accounts: Int?
  public let subscriptions: Int?
  public let games: Int?
  public let streaming: Int?
  public let competitions: Int?
  public let exceptions: Int?
  public let recentActivity: [DashboardActivity]?

  enum CodingKeys: String, CodingKey {
    case accounts, subscriptions, games, streaming, competitions, exceptions
    case recentActivity = "recent_activity"
  }
}

/// Postgres emits up to microsecond precision, which `ISO8601DateFormatter` does not parse reliably.
/// The UI never shows sub-second precision, so the fraction is dropped.
func parseTimestamp(_ value: String) -> Date? {
  let wholeSeconds = value.replacingOccurrences(of: #"\.\d+"#, with: "", options: .regularExpression)
  return ISO8601DateFormatter().date(from: wholeSeconds)
}
