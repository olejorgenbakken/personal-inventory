import Foundation
import Observation

@MainActor @Observable
public final class DashboardModel {
  public private(set) var overview: DashboardOverview?
  public private(set) var error: InventoryError?
  public private(set) var isLoading = false

  private let service: any InventoryService

  public init(service: any InventoryService) {
    self.service = service
  }

  /// Keeps the last loaded overview on failure so the screen can show it as stale.
  public func load() async {
    isLoading = true
    defer { isLoading = false }
    do {
      overview = try await service.overview()
      error = nil
    } catch {
      guard !Task.isCancelled else { return }
      self.error = InventoryError(error)
    }
  }
}

@MainActor @Observable
public final class QueueModel {
  public var filter = QueueFilter.pending
  public var search = ""
  public private(set) var items: [ReviewItem] = []
  public private(set) var hasLoaded = false
  public private(set) var hasMore = false
  public private(set) var isLoadingMore = false
  public private(set) var error: InventoryError?

  private let service: any InventoryService
  private var nextOffset = 0
  private var generation = 0

  public init(service: any InventoryService) {
    self.service = service
  }

  /// Drops rows that belong to another filter or search while the new result loads.
  public func reset() {
    generation += 1
    items = []
    hasLoaded = false
    hasMore = false
    isLoadingMore = false
    error = nil
  }

  public func load() async {
    generation += 1
    isLoadingMore = false
    await fetch(offset: 0)
  }

  public func loadMore() async {
    guard hasMore, !isLoadingMore else { return }
    isLoadingMore = true
    await fetch(offset: nextOffset)
  }

  private func fetch(offset: Int) async {
    let current = generation
    let request = ReviewQueueRequest(filter: filter, search: search, offset: offset)
    do {
      let page = try await service.reviewQueue(request)
      guard current == generation else { return }
      if offset == 0 {
        items = page
      } else {
        // New mail shifts server offsets, so a page can repeat rows that are already shown.
        let known = Set(items.map(\.id))
        items += page.filter { !known.contains($0.id) }
      }
      nextOffset = offset + page.count
      hasMore = page.count == ReviewQueueRequest.pageSize
      hasLoaded = true
      error = nil
    } catch {
      guard current == generation else { return }
      if !Task.isCancelled { self.error = InventoryError(error) }
    }
    isLoadingMore = false
  }
}

@MainActor @Observable
public final class ReviewModel {
  public let item: ReviewItem
  public var approvedType: ApprovedType
  public var note = ""
  public private(set) var isSubmitting = false
  public private(set) var error: InventoryError?

  private let service: any InventoryService

  public init(item: ReviewItem, service: any InventoryService) {
    self.item = item
    self.service = service
    approvedType = item.approvedType ?? .travel
  }

  /// Returns true only after the server has confirmed the decision.
  public func submit(_ decision: ReviewDecision) async -> Bool {
    guard !isSubmitting else { return false }
    isSubmitting = true
    defer { isSubmitting = false }
    error = nil
    do {
      try await service.decide(
        ReviewDecisionRequest(inboxID: item.id, decision: decision, approvedType: approvedType, note: note))
      return true
    } catch {
      self.error = InventoryError(error)
      return false
    }
  }
}

extension InventoryError {
  init(_ error: any Error) {
    self = error as? InventoryError ?? .unavailable
  }
}
