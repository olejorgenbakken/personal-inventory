import Foundation
import Testing

@testable import InventoryCore

private func rows(_ ids: Range<Int>) -> [ReviewItem] {
  let json = ids.map { #"{"inbox_id":"\#($0)"}"# }.joined(separator: ",")
  return try! JSONDecoder().decode([ReviewItem].self, from: Data("[\(json)]".utf8))
}

private actor StubService: InventoryService {
  typealias Queue = @Sendable (ReviewQueueRequest) async throws -> [ReviewItem]
  private var queue: Queue
  private var failure: InventoryError?
  private(set) var decisions = 0

  init(queue: @escaping Queue = { _ in [] }) { self.queue = queue }

  func fail(with error: InventoryError?) { failure = error }

  func overview() async throws -> DashboardOverview? {
    if let failure { throw failure }
    return try JSONDecoder().decode(DashboardOverview.self, from: Data(#"{"accounts":3}"#.utf8))
  }

  func reviewQueue(_ request: ReviewQueueRequest) async throws -> [ReviewItem] {
    if let failure { throw failure }
    return try await queue(request)
  }

  func decide(_ request: ReviewDecisionRequest) async throws {
    decisions += 1
    try await Task.sleep(for: .milliseconds(50))
    if let failure { throw failure }
  }
}

@MainActor @Test func dashboardKeepsStaleDataWhenRefreshFails() async {
  let service = StubService()
  let model = DashboardModel(service: service)
  await model.load()
  await service.fail(with: .offline)
  await model.load()
  #expect(model.overview?.accounts == 3)
  #expect(model.error == .offline)
}

@MainActor @Test func queuePagesWithoutRepeatingShiftedRows() async {
  let model = QueueModel(service: StubService { $0.offset == 0 ? rows(0..<50) : rows(49..<60) })
  await model.load()
  #expect(model.hasMore)
  await model.loadMore()
  #expect(model.items.map(\.id) == (0..<60).map(String.init))
  #expect(!model.hasMore)
}

@MainActor @Test func lateResponseForOldFilterIsIgnored() async {
  let model = QueueModel(
    service: StubService { request in
      guard request.filter == .pending else { return rows(100..<101) }
      try? await Task.sleep(for: .milliseconds(200))
      return rows(0..<1)
    })
  let slow = Task { await model.load() }
  try? await Task.sleep(for: .milliseconds(50))
  model.filter = .approved
  model.reset()
  await model.load()
  await slow.value
  #expect(model.items.map(\.id) == ["100"])
}

@MainActor @Test func duplicateDecisionTapsAreSentOnce() async {
  let service = StubService()
  let model = ReviewModel(item: rows(0..<1)[0], service: service)
  async let first = model.submit(.approved)
  async let second = model.submit(.approved)
  let results = await [first, second]
  #expect(results.filter { $0 }.count == 1)
  #expect(await service.decisions == 1)
}

@MainActor @Test func failedDecisionKeepsInputAndReportsError() async {
  let service = StubService()
  await service.fail(with: .unauthorized)
  let model = ReviewModel(item: rows(0..<1)[0], service: service)
  model.note = "Viktig"
  #expect(await model.submit(.rejected) == false)
  #expect(model.error == .unauthorized)
  #expect(model.note == "Viktig")
}
