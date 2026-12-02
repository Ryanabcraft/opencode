import type { PromptModel } from "@/composer/schema"
import type { ServerConnection } from "@/runtime/server/registry"

export type CodexHomeTarget = {
  readonly server: ServerConnection.Key
  readonly directory: string
  readonly label: string
}

export type CodexHomeRequest = {
  readonly text: string
  readonly target: CodexHomeTarget
  readonly model: PromptModel | undefined
}

export type CodexHomeComposerState =
  | { readonly status: "idle" }
  | { readonly status: "sending"; readonly request: CodexHomeRequest }

export type CodexHomeComposerEvent =
  | { readonly type: "submitted"; readonly request: CodexHomeRequest }
  | { readonly type: "settled" }

export function createCodexHomeComposerState(): CodexHomeComposerState {
  return { status: "idle" }
}

export function transitionCodexHomeComposer(
  state: CodexHomeComposerState,
  event: CodexHomeComposerEvent,
): CodexHomeComposerState {
  if (state.status === "sending") return event.type === "settled" ? { status: "idle" } : state

  return event.type === "submitted" ? { status: "sending", request: event.request } : state
}
