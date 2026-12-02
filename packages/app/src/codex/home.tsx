import { Menu } from "@opencode/ui/menu"
import { MenuScroll } from "@opencode/ui/menu-scroll"
import { displayName } from "@opencode/ui/project-avatar"
import { createEffect, createMemo, For, onCleanup, Show } from "solid-js"
import { createStore, produce } from "solid-js/store"
import type { PromptModel } from "@/composer/schema"
import { useLanguage } from "@/runtime/i18n/language"
import { ServerConnection } from "@/runtime/server/registry"
import { useGlobal } from "@/runtime/server/runtime"
import { normalizeProviderList } from "@/runtime/server/global-sync/utils"
import { useLayout } from "@/shell/state/layout"
import { useTabs } from "@/shell/tabs/tabs"
import { CodexIcon } from "./icons"
import {
  createCodexHomeComposerState,
  transitionCodexHomeComposer,
  type CodexHomeComposerEvent,
  type CodexHomeComposerState,
  type CodexHomeTarget,
} from "./home-composer-machine"

const targetKey = (target: Pick<CodexHomeTarget, "server" | "directory">) =>
  JSON.stringify([target.server, target.directory])

const modelKey = (model: Pick<PromptModel, "providerID" | "modelID">) =>
  JSON.stringify([model.providerID, model.modelID])

/** Codex's start screen: the mark and the question above a composer anchored to the bottom. */
export function CodexHome() {
  const language = useLanguage()
  const layout = useLayout()
  const global = useGlobal()
  const tabs = useTabs()
  const [state, setState] = createStore<{
    text: string
    target?: CodexHomeTarget
    model?: PromptModel
    composer: CodexHomeComposerState
  }>({ text: "", composer: createCodexHomeComposerState() })

  const targets = createMemo(() =>
    global.servers.list().flatMap((connection) => {
      const server = ServerConnection.key(connection)
      const projects = global.serverCtx(server)?.projects
      if (!projects) return []
      return projects.list().map(
        (project): CodexHomeTarget => ({
          server,
          directory: project.worktree,
          label: displayName(project),
        }),
      )
    }),
  )

  const sameTarget = (a: { server?: string; directory?: string }, b: { server?: string; directory?: string }) =>
    a.server === b.server && a.directory === b.directory

  // One chosen project drives the chip, the catalog and the Session this screen starts. The persisted
  // selection is the starting point; after that the explicit choice wins until another surface changes it.
  createEffect(() => {
    const list = targets()
    const selection = layout.home.selection()
    const selected = list.find((item) => sameTarget(item, selection))

    if (selected && (!state.target || !sameTarget(selected, state.target))) {
      setState("target", selected)

      return
    }

    const chosen = state.target
    if (chosen && list.some((item) => sameTarget(item, chosen))) return

    const next = selected ?? list.find((item) => item.server === selection.server) ?? list[0]
    if (!next) return

    setState("target", next)
    if (!selected) layout.home.setSelection({ server: next.server, directory: next.directory })
  })

  const target = () => state.target

  const choose = (next: CodexHomeTarget) => {
    setState("target", next)
    layout.home.setSelection({ server: next.server, directory: next.directory })
  }

  // The catalog is a per-server, per-directory read. Refreshing it when the project changes keeps the model picker
  // in step with the providers that project can actually reach.
  createEffect(() => {
    const project = target()
    const context = project && global.serverCtx(project.server)
    if (!project || !context || context.sdk.connection.status() !== "connected") return
    const data = context.data
    const ref = { directory: project.directory }
    void Promise.all([data.location.provider.sync(ref), data.location.model.sync(ref)]).catch(() => undefined)
  })

  const catalog = createMemo(() => {
    const project = target()
    if (!project) return
    const data = global.serverCtx(project.server)?.data
    if (!data) return
    const ref = { directory: project.directory }
    const provider = data.location.provider.list(ref)
    const model = data.location.model.list(ref)
    if (!provider || !model) return
    return normalizeProviderList(provider, model)
  })

  const modelGroups = createMemo(() => {
    const list = catalog()
    if (!list) return []
    return [...list.all.values()]
      .filter((provider) => Object.keys(provider.models).length > 0)
      .map((provider) => ({
        id: provider.id,
        name: provider.name,
        models: Object.values(provider.models).map((model) => ({ id: model.id, name: model.name })),
      }))
  })

  const currentModel = createMemo<PromptModel | undefined>(() => {
    const groups = modelGroups()
    const chosen = state.model
    if (chosen) {
      const group = groups.find((item) => item.id === chosen.providerID)
      if (group?.models.some((item) => item.id === chosen.modelID)) return chosen
    }
    for (const [providerID, modelID] of Object.entries(catalog()?.default ?? {})) {
      const group = groups.find((item) => item.id === providerID)
      if (group?.models.some((item) => item.id === modelID)) return { providerID, modelID }
    }
    const group = groups[0]
    const model = group?.models[0]
    if (!group || !model) return
    return { providerID: group.id, modelID: model.id }
  })

  const modelLabel = createMemo(() => {
    const selected = currentModel()
    if (!selected) return language.t("codex.composer.model")
    const group = modelGroups().find((item) => item.id === selected.providerID)
    return group?.models.find((item) => item.id === selected.modelID)?.name ?? language.t("codex.composer.model")
  })

  const sending = () => state.composer.status === "sending"

  const dispatch = (event: CodexHomeComposerEvent) =>
    setState(
      produce((draft) => {
        draft.composer = transitionCodexHomeComposer(draft.composer, event)
      }),
    )

  const submit = () => {
    const project = target()
    const text = state.text.trim()
    if (!project || !text || sending()) return
    dispatch({ type: "submitted", request: { text, target: project, model: currentModel() } })
  }

  // Let the send lift play before handing the draft to the router; the delay is owned by this component's lifetime.
  createEffect(() => {
    const composer = state.composer
    if (composer.status !== "sending") return
    const request = composer.request
    const timer = setTimeout(() => {
      setState("text", "")
      void tabs
        .newDraft({ server: request.target.server, directory: request.target.directory }, request.text, request.model, {
          autoSend: true,
        })
        .catch(() => {
          setState("text", request.text)
          dispatch({ type: "settled" })
        })
    }, 160)
    onCleanup(() => clearTimeout(timer))
  })

  const resize = (element: HTMLTextAreaElement) => {
    element.style.height = "auto"
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`
  }

  return (
    <div data-slot="codex-home" class="flex w-full min-h-0 flex-1 flex-col self-stretch">
      <div data-slot="codex-home-hero">
        <div data-slot="codex-home-mark" aria-hidden="true" />
        <h1 data-slot="codex-home-title">{language.t("home.start.title")}</h1>
      </div>
      <form
        data-slot="codex-home-composer"
        data-sending={sending() ? "" : undefined}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div data-slot="codex-home-composer-box">
          <textarea
            rows={1}
            autofocus
            readOnly={sending()}
            value={state.text}
            placeholder={language.t("home.start.placeholder")}
            aria-label={language.t("home.start.placeholder")}
            onInput={(event) => {
              setState("text", event.currentTarget.value)
              resize(event.currentTarget)
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.isComposing) return
              event.preventDefault()
              submit()
            }}
          />
          <div data-slot="codex-home-toolbar">
            <div data-slot="codex-home-chips">
              <Menu gutter={8} modal={false} placement="top-start">
                <Menu.Trigger
                  as="button"
                  type="button"
                  data-slot="codex-home-chip"
                  data-kind="project"
                  disabled={targets().length === 0 || sending()}
                >
                  <CodexIcon name="folder" size={16} />
                  <span data-slot="codex-home-chip-label">
                    {target()?.label ?? language.t("home.start.noProjects")}
                  </span>
                  <CodexIcon name="chevronDown" size={14} class="codex-chip-chevron" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Content class="codex-popover">
                    <div data-slot="codex-popover-heading">{language.t("codex.composer.project")}</div>
                    <MenuScroll class="max-h-[min(18rem,40dvh)]" viewportClass="p-0.5">
                      <Menu.RadioGroup
                        value={target() ? targetKey(target()!) : ""}
                        onChange={(value) => {
                          const next = targets().find((item) => targetKey(item) === value)
                          if (next) choose(next)
                        }}
                      >
                        <For each={targets()}>
                          {(item) => (
                            <Menu.RadioItem value={targetKey(item)} closeOnSelect>
                              <CodexIcon name="folder" size={16} />
                              <span data-slot="codex-home-chip-label">{item.label}</span>
                            </Menu.RadioItem>
                          )}
                        </For>
                      </Menu.RadioGroup>
                    </MenuScroll>
                  </Menu.Content>
                </Menu.Portal>
              </Menu>
              <Menu gutter={8} modal={false} placement="top-start">
                <Menu.Trigger
                  as="button"
                  type="button"
                  data-slot="codex-home-chip"
                  data-kind="model"
                  disabled={modelGroups().length === 0 || sending()}
                >
                  <CodexIcon name="sparkle" size={15} />
                  <span data-slot="codex-home-chip-label">{modelLabel()}</span>
                  <CodexIcon name="chevronDown" size={14} class="codex-chip-chevron" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Content class="codex-popover codex-popover--models">
                    <div data-slot="codex-popover-heading">{language.t("codex.composer.model")}</div>
                    <MenuScroll class="max-h-[min(18rem,40dvh)]" viewportClass="p-0.5">
                      <Menu.RadioGroup
                        value={currentModel() ? modelKey(currentModel()!) : ""}
                        onChange={(value) => {
                          const [providerID, modelID] = JSON.parse(value) as [string, string]
                          if (!providerID || !modelID) return
                          setState("model", { providerID, modelID })
                        }}
                      >
                        <For each={modelGroups()}>
                          {(group) => (
                            <>
                              <Show when={modelGroups().length > 1}>
                                <div data-slot="codex-popover-group">{group.name}</div>
                              </Show>
                              <For each={group.models}>
                                {(model) => (
                                  <Menu.RadioItem
                                    value={modelKey({ providerID: group.id, modelID: model.id })}
                                    closeOnSelect
                                  >
                                    {model.name}
                                  </Menu.RadioItem>
                                )}
                              </For>
                            </>
                          )}
                        </For>
                      </Menu.RadioGroup>
                    </MenuScroll>
                  </Menu.Content>
                </Menu.Portal>
              </Menu>
            </div>
            <button
              type="submit"
              data-slot="codex-home-send"
              data-ready={!!target() && state.text.trim().length > 0}
              aria-label={language.t("home.start.send")}
              disabled={!target() || state.text.trim().length === 0 || sending()}
            >
              <CodexIcon name="send" size={15} />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
