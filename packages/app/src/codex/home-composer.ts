import { Session } from "@opencode/schema/session"
import { startTransition } from "solid-js"
import type { ComposerSession, NewSessionComposerAdapter } from "@/composer/adapter"
import { createComposerModel } from "@/composer/model"
import { useComposerState } from "@/composer/persistence"
import { createComposerControls, createComposerModelSelection } from "@/composer/selection"
import { useLocal } from "@/providers/models/selection"
import { useLanguage } from "@/runtime/i18n/language"
import { useServerSDK } from "@/runtime/server/client"
import { useData, useServer } from "@/runtime/server/current"
import { formatServerError } from "@/runtime/server/errors"
import { showToast } from "@/shell/notifications/toast"
import { useTabs } from "@/shell/tabs/tabs"

/** The Home composer starts a real Session in the selected project, exactly like the draft page. */
export function createCodexHomeComposer(input: { directory: () => string }) {
  const prompt = useComposerState()
  const local = useLocal()
  const data = useData()
  const server = useServer()
  const serverSDK = useServerSDK()
  const tabs = useTabs()
  const language = useLanguage()
  const selection = createComposerModelSelection({ agent: () => local.agent.current() })
  const controls = createComposerControls({ model: selection })
  let createdTab: ReturnType<typeof tabs.addSessionTab> | undefined

  const createdSession = (id: Session.ID, directory: string): ComposerSession => ({
    id,
    directory,
    handoff: server.ctx.handoff.forSession(id),
    api: serverSDK.api.session,
    file: serverSDK.api.file,
    data,
    current: () => data.session.get(id),
    admitted: (messageID) => data.session.input.has(id, messageID) || !!data.session.message.get(id, messageID),
  })

  const adapter: NewSessionComposerAdapter = {
    kind: "new-session",
    state: prompt.capture(),
    ready: prompt.ready,
    controls,
    working: () => false,
    submitted() {
      // The draft is cleared before the composer goes away, so navigation waits a microtask.
      const tab = createdTab
      if (tab) queueMicrotask(() => tabs.select(tab))
    },
    async start(model) {
      const directory = input.directory()
      const sessionID = Session.ID.create()
      const created = await data.session
        .create({
          id: sessionID,
          agent: model.agent,
          model: {
            id: model.model.modelID,
            providerID: model.model.providerID,
            variant: model.variant,
          },
          location: { directory },
        })
        .request.then(
          () => true,
          (error: unknown) => {
            showToast({
              variant: "error",
              title: language.t("prompt.toast.sessionCreateFailed.title"),
              description: formatServerError(error, language.t),
            })

            return false
          },
        )

      if (!created) return

      const cleanupReady = startTransition(() => {
        local.session.promote(directory, sessionID, {
          agent: model.agent,
          model: model.model,
          variant: model.variant,
          choices: selection.remembered(),
        })
      })
      createdTab = tabs.addSessionTab({ server: server.key, sessionId: sessionID })

      return { session: createdSession(sessionID, directory), cleanupReady }
    },
  }

  return { model: createComposerModel(adapter), selection }
}
