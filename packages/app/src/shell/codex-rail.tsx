import { Icon } from "@opencode/ui/icon"
import { Tooltip } from "@opencode/ui/tooltip"
import { useCommand } from "@/shell/commands/command"
import { useLanguage } from "@/runtime/i18n/language"

export function CodexRail() {
  const command = useCommand()
  const language = useLanguage()

  return (
    <nav data-slot="codex-rail" aria-label={language.t("command.category.navigation")}>
      <div data-rail="mark" />
      <Tooltip placement="right" value={language.t("command.session.new")}>
        <button type="button" data-rail-button aria-label={language.t("command.session.new")} onClick={() => command.trigger("tab.new")}>
          <Icon name="plus" />
        </button>
      </Tooltip>
      <Tooltip placement="right" value={language.t("command.session.search")}>
        <button type="button" data-rail-button aria-label={language.t("command.session.search")} onClick={() => command.trigger("sessions.search")}>
          <Icon name="magnifying-glass" />
        </button>
      </Tooltip>
      <div data-rail="spacer" />
      <Tooltip placement="right" value={language.t("command.settings.open")}>
        <button type="button" data-rail-button aria-label={language.t("command.settings.open")} onClick={() => command.trigger("settings.open")}>
          <Icon name="settings-gear" />
        </button>
      </Tooltip>
    </nav>
  )
}