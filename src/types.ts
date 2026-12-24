export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'deferred'
export type ApprovedType = 'travel' | 'ticket' | 'subscription'
export interface ReviewItem { inbox_id: string; sender: string | null; subject: string | null; received_at: string | null; classification: string | null; confidence: number | null; rationale: string | null; decision: ReviewStatus | null; approved_type: ApprovedType | null }
