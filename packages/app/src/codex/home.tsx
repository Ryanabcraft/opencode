import { Icon } from "@opencode/ui/icon"
import { Menu } from "@opencode/ui/menu"
import { displayName } from "@opencode/ui/project-avatar"
import { createMemo, For } from "solid-js"
import { createStore } from "solid-js/store"
import { useLanguage } from "@/runtime/i18n/language"
import { ServerConnection } from "@/runtime/server/registry"
import { useGlobal } from "@/runtime/server/runtime"
import { useLayout } from "@/shell/state/layout"
import { useTabs } from "@/shell/tabs/tabs"

type Target = { server: ServerConnection.Key; directory: string; label: string }

/** Codex's start screen: the mark and the question above a composer anchored to the bottom. */
export function CodexHome() {
  const language = useLanguage()
  const layout = useLayout()
  const global = useGlobal()
  const tabs = useTabs()
  const [state, setState] = createStore<{ text: string; target?: Target }>({ text: "" })

  const targets = createMemo(() =>
    global.servers.list().flatMap((connection) => {
      const server = ServerConnection.key(connection)
      const projects = global.serverCtx(server)?.projects
      if (!projects) return []
      return projects.list().map((project): Target => ({
        server,
        directory: project.worktree,
        label: displayName(project),
      }))
    }),
  )

  const target = createMemo(() => {
    const chosen = state.target
    if (chosen) {
      const match = targets().find((item) => item.server === chosen.server && item.directory === chosen.directory)
      if (match) return match
    }
    const selection = layout.home.selection()
    return (
      targets().find((item) => item.server === selection.server && item.directory === selection.directory) ??
      targets().find((item) => item.server === selection.server) ??
      targets()[0]
    )
  })

  const choose = (next: Target) => {
    setState("target", next)
    layout.home.setSelection({ server: next.server, directory: next.directory })
  }

  const submit = () => {
    const project = target()
    const text = state.text.trim()
    if (!project || !text) return
    setState("text", "")
    void tabs.newDraft({ server: project.server, directory: project.directory }, text)
  }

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
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div data-slot="codex-home-context">
          <Menu gutter={4} modal={false} placement="bottom-start">
            <Menu.Trigger
              as="button"
              type="button"
              data-slot="codex-home-project"
              disabled={targets().length === 0}
            >
              <Icon name="folder" />
              <span>{target()?.label ?? language.t("home.start.noProjects")}</span>
              <Icon name="chevron-down" data-slot="codex-home-project-chevron" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content>
                <For each={targets()}>
                  {(item) => <Menu.Item onSelect={() => choose(item)}>{item.label}</Menu.Item>}
                </For>
              </Menu.Content>
            </Menu.Portal>
          </Menu>
        </div>
        <div data-slot="codex-home-composer-box">
          <textarea
            rows={1}
            autofocus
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
            <button
              type="submit"
              data-slot="codex-home-send"
              data-ready={!!target() && state.text.trim().length > 0}
              aria-label={language.t("home.start.send")}
              disabled={!target() || state.text.trim().length === 0}
            >
              <Icon name="arrow-up" />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
