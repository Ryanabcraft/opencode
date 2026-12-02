import { For } from "solid-js"
import { Icon } from "@opencode/ui/icon"
import { Tooltip } from "@opencode/ui/tooltip"
import { CodexIcon, type CodexIconName } from "@/codex/icons"
import { useLanguage } from "@/runtime/i18n/language"
import { useSettingsSurface } from "@/settings/surface"
import { useCommand } from "@/shell/commands/command"
import { useLayout } from "@/shell/state/layout"

export function CodexRail() {
  const command = useCommand()
  const language = useLanguage()
  const layout = useLayout()
  const settings = useSettingsSurface()

  const items = (): { id: string; icon: CodexIconName; label: string; active: boolean; run: () => void }[] => {
    const route = layout.route().type
    return [
      {
        id: "home",
        icon: "home",
        label: language.t("home.title"),
        active: route === "home",
        run: () => command.trigger("home.toggle"),
      },
      {
        id: "search",
        icon: "search",
        label: language.t("command.session.search"),
        active: false,
        run: () => command.trigger("sessions.search"),
      },
      {
        id: "automations",
        icon: "clock",
        label: language.t("automations.title"),
        active: route === "automations",
        run: () => command.trigger("automations.open"),
      },
      {
        id: "new-session",
        icon: "compose",
        label: language.t("command.session.new"),
        active: route === "draft",
        run: () => command.trigger("tab.new"),
      },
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
              onClick={() => item.run()}
            >
              <CodexIcon name={item.icon} />
            </button>
          </Tooltip>
        )}
      </For>
      <div data-rail="spacer" />
      <Tooltip placement="right" value={language.t("command.settings.open")}>
        <button
          type="button"
          data-rail-button
          data-rail-id="settings"
          aria-label={language.t("command.settings.open")}
          onClick={() => settings.open()}
        >
          <Icon name="settings-gear" />
        </button>
      </Tooltip>
    </nav>
  )
}
