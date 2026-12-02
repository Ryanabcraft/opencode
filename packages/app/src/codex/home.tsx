import { createEffect, createMemo, Show } from "solid-js"
import { Composer } from "@/composer/composer"
import { useComposerCommands } from "@/composer/commands"
import { CommentsProvider } from "@/composer/comments"
import { ComposerPersistenceProvider } from "@/composer/persistence"
import { useLanguage } from "@/runtime/i18n/language"
import { ServerConnection } from "@/runtime/server/registry"
import { useGlobal } from "@/runtime/server/runtime"
import { ServerProvider } from "@/runtime/server/current"
import { ModelsProvider } from "@/providers/models/models"
import { SessionUIProvider } from "@/shell/routes/session-ui-provider"
import { useLayout } from "@/shell/state/layout"
import { LocationProvider } from "@/workspaces/location"
import { FileProvider } from "@/workspaces/files/model"
import { createCodexHomeComposer } from "./home-composer"

type HomeTarget = {
  server: ServerConnection.Key
  directory: string
}

/** Codex's start screen: the mark and the question above the real Session composer. */
export function CodexHome() {
  const language = useLanguage()
  const layout = useLayout()
  const global = useGlobal()

  const targets = createMemo(() =>
    global.servers.list().flatMap((connection) => {
      const server = ServerConnection.key(connection)
      const projects = global.serverCtx(server)?.projects
      if (!projects) return []
      return projects.list().map(
        (project): HomeTarget => ({
          server,
          directory: project.worktree,
        }),
      )
    }),
  )

  const sameTarget = (a: { server?: string; directory?: string }, b: { server?: string; directory?: string }) =>
    a.server === b.server && a.directory === b.directory

  // The persisted selection drives this screen; the first project stands in until it points somewhere real.
  const target = createMemo(() => {
    const list = targets()
    const selection = layout.home.selection()
    return (
      list.find((item) => sameTarget(item, selection)) ??
      list.find((item) => item.server === selection.server) ??
      list[0]
    )
  })

  createEffect(() => {
    const next = target()
    if (!next || sameTarget(next, layout.home.selection())) return
    layout.home.setSelection({ server: next.server, directory: next.directory })
  })

  return (
    <div data-slot="codex-home" class="flex w-full min-h-0 flex-1 flex-col self-stretch">
      <div data-slot="codex-home-hero">
        <div data-slot="codex-home-mark" aria-hidden="true" />
        <h1 data-slot="codex-home-title">{language.t("home.start.title")}</h1>
      </div>
      <Show
        when={target()}
        keyed
        fallback={<p data-slot="codex-home-empty">{language.t("home.start.noProjects")}</p>}
      >
        {(project) => (
          <Show
            when={global.servers.list().find((connection) => ServerConnection.key(connection) === project.server)}
            keyed
          >
            {(connection) => (
              <ServerProvider conn={connection}>
                <ModelsProvider directory={project.directory}>
                  <LocationProvider directory={project.directory}>
                    <SessionUIProvider directory={project.directory} server={project.server}>
                      <FileProvider>
                        <ComposerPersistenceProvider>
                          <CommentsProvider>
                            <HomeComposer project={project} />
                          </CommentsProvider>
                        </ComposerPersistenceProvider>
                      </FileProvider>
                    </SessionUIProvider>
                  </LocationProvider>
                </ModelsProvider>
              </ServerProvider>
            )}
          </Show>
        )}
      </Show>
    </div>
  )
}

function HomeComposer(props: { project: HomeTarget }) {
  const composer = createCodexHomeComposer({ directory: () => props.project.directory })
  useComposerCommands({ model: composer.selection })

  return (
    <div data-slot="codex-home-composer">
      <Composer model={composer.model} />
    </div>
  )
}
