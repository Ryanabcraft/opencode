import { For } from "solid-js"
import { Icon } from "@opencode/ui/icon"
import { Tooltip } from "@opencode/ui/tooltip"
import { CodexIcon, type CodexIconName } from "@/codex/icons"
import { useLanguage } from "@/runtime/i18n/language"
import { useCommand } from "@/shell/commands/command"
import { useLayout } from "@/shell/state/layout"

export function CodexRail() {
  const command = useCommand()
  const language = useLanguage()
  const layout = useLayout()

  const items = (): { id: string; icon: CodexIconName; label: string; active: boolean; run?: () => void }[] => {
    const route = layout.route().type
    return [
      {
        id: "home",
        icon: "home",
        label: language.t("codex.rail.home"),
        active: route === "home",
        run: () => command.trigger("home.toggle"),
      },
      {
        id: "chats",
        icon: "chats",
        label: language.t("codex.rail.chats"),
        active: route === "session" || route === "draft",
        run: () => command.trigger("sessions.search"),
      },
      { id: "tasks", icon: "tasks", label: language.t("codex.rail.tasks"), active: false },
      { id: "library", icon: "library", label: language.t("codex.rail.library"), active: false },
      { id: "explore", icon: "explore", label: language.t("codex.rail.explore"), active: false },
      { id: "more", icon: "more", label: language.t("codex.rail.more"), active: false },
    ]
  }

  return (
    <nav data-slot="codex-rail" aria-label={language.t("command.category.navigation")}>
      <For each={items()}>
        {(item) => (
          <Tooltip placement="right" value={item.label}>
            <button
              type="button"
              data-rail-button
              data-rail-id={item.id}
              data-active={item.active ? "" : undefined}
              aria-label={item.label}
              aria-disabled={item.run ? undefined : "true"}
              onClick={() => item.run?.()}
            >
              <CodexIcon name={item.icon} />
            </button>
          </Tooltip>
        )}
      </For>
      <div data-rail="separator" />
      <Tooltip placement="right" value={language.t("codex.rail.branches")}>
        <button
          type="button"
          data-rail-button
          data-rail-id="branches"
          aria-label={language.t("codex.rail.branches")}
          aria-disabled="true"
        >
          <CodexIcon name="branch" />
        </button>
      </Tooltip>
      <div data-rail="spacer" />
      <Tooltip placement="right" value={language.t("command.settings.open")}>
        <button
          type="button"
          data-rail-button
          data-rail-id="settings"
          aria-label={language.t("command.settings.open")}
          onClick={() => command.trigger("settings.open")}
        >
          <Icon name="settings-gear" />
        </button>
      </Tooltip>
    </nav>
  )
}
