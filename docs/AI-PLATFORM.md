# AI platform direction

Status: architecture guidance only. No model provider, API route, or AI runtime is currently configured by this document.

## Current application boundary
The application is a React 19 + TypeScript + Vite browser client backed by Supabase Auth and narrowly scoped RPCs. It does not currently have a trusted server-side runtime for model calls. Do not call an LLM directly from the browser.

## Recommended target architecture
1. **UI:** React client sends a narrowly scoped task request to an authenticated server endpoint.
2. **Identity and authorization:** Server validates the Supabase access token, resolves the user, and independently enforces account and resource permissions. Never trust a user ID or allowlist claim supplied in the request body.
3. **AI orchestration:** Server uses Vercel AI SDK with Vercel AI Gateway for provider routing, model selection, observability, and spend controls.
4. **Structured output:** Validate model input and output against runtime schemas. Reject malformed or out-of-policy results.
5. **Tools:** Expose narrowly scoped read tools. Keep writes behind deterministic application services and explicit user confirmation.
6. **Persistence:** Store only necessary task metadata, evaluation results, and audit events. Avoid retaining raw prompts or sensitive content by default.
7. **Evaluation and operations:** Maintain representative eval cases, latency/error telemetry, token/cost budgets, rate limits, and trace IDs.

## Non-negotiable controls
- No provider secrets, service-role keys, refresh tokens, or privileged credentials in Vite-exposed variables.
- No direct browser access to app_private.
- No AI authority to change authorization, account allowlists, or database grants.
- No Gmail message bodies or attachments sent to an AI provider without explicit authorization and a documented data-flow review.
- AI suggestions must be distinguishable from verified facts. Show evidence and uncertainty where applicable.
- Consequential actions require a preview and explicit confirmation.
- Provide a deterministic fallback for critical workflows.

## First suitable AI feature
Start with a read-only assistant over explicitly approved metadata, such as explaining why an item was classified or helping prioritize a review queue. Do not begin with autonomous inbox actions.

## Implementation gate
Before enabling AI:
- Select and configure a trusted server runtime.
- Confirm authentication and per-user authorization at the server boundary.
- Read current Vercel AI SDK and AI Gateway documentation.
- Define data minimization, provider retention, and privacy requirements.
- Add schema validation, rate limits, spend limits, and observability.
- Build an eval set with normal, ambiguous, adversarial, malformed, and refusal examples.
- Verify the complete browser → server → model → validated response flow.
