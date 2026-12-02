// Codex's rail and menu glyphs, traced from the desktop app's own icon set.
const glyphs = {
  home: () => (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2.7 3.4 9.9v9.3A2 2 0 0 0 5.4 21h4.2v-5.1a2.4 2.4 0 0 1 4.8 0V21h4.2a2 2 0 0 0 2-1.8V9.9Z"
    />
  ),
  search: () => (
    <>
      <circle cx="11" cy="11" r="6.3" />
      <path d="m15.7 15.7 3.8 3.8" />
    </>
  ),
  clock: () => (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.2v5.1l3.5 2.1" />
    </>
  ),
  compose: () => (
    <>
      <path d="M20.2 12.4v5.4a2.4 2.4 0 0 1-2.4 2.4H6.2a2.4 2.4 0 0 1-2.4-2.4V6.2a2.4 2.4 0 0 1 2.4-2.4h5.4" />
      <path d="M17.6 3.7a1.9 1.9 0 0 1 2.7 2.7l-7.7 7.7-3.6.9.9-3.6Z" />
    </>
  ),
  folder: () => (
    <path d="M3.4 7.1V6.6a2.4 2.4 0 0 1 2.4-2.4h3.3l2.2 2.4h7a2.4 2.4 0 0 1 2.4 2.4v9.7a2.4 2.4 0 0 1-2.4 2.4H5.8a2.4 2.4 0 0 1-2.4-2.4Z" />
  ),
  chevronDown: () => <path d="m6.8 9.4 5.2 5.2 5.2-5.2" />,
}

export type CodexIconName = keyof typeof glyphs

export function CodexIcon(props: { name: CodexIconName; size?: number; class?: string }) {
  const size = () => props.size ?? 20

  return (
    <svg
      width={size()}
      height={size()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class={props.class}
    >
      {glyphs[props.name]()}
    </svg>
  )
}
