// Codex's rail and menu glyphs, traced from the desktop app's own icon set.
const glyphs = {
  home: () => (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2.7 3.4 9.9v9.3A2 2 0 0 0 5.4 21h4.2v-5.1a2.4 2.4 0 0 1 4.8 0V21h4.2a2 2 0 0 0 2-1.8V9.9Z"
    />
  ),
  chats: () => (
    <>
      <path d="M9.4 4.4h8a2.7 2.7 0 0 1 2.7 2.7v7.5a2.7 2.7 0 0 1-2.7 2.7h-.8" />
      <rect x="3.4" y="7.9" width="11.6" height="11.6" rx="3.2" />
      <circle cx="9.2" cy="13.7" r="2" />
    </>
  ),
  tasks: () => (
    <>
      <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5.2" />
      <path d="m8.1 12.3 2.6 2.6 5.2-5.5" />
    </>
  ),
  library: () => (
    <>
      <rect x="4.2" y="4.3" width="3.4" height="15.4" rx="1.7" />
      <rect x="10.3" y="4.3" width="3.4" height="15.4" rx="1.7" />
      <path d="M17.6 5.4c1.3 1.1 2 3.5 2 6.6v6.1" stroke-width="3.3" stroke-linecap="round" />
    </>
  ),
  explore: () => (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M8.4 14.2c.3-3 3.4-5.4 6.3-4.6 2.2.6 3.3 2.8 2.4 4.6-.7 1.4-2.5 2-3.8 1.3-1.1-.6-1.5-1.9-.9-2.9" />
    </>
  ),
  more: () => (
    <>
      <circle cx="5.7" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18.3" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  branch: () => (
    <>
      <circle cx="6.8" cy="5.9" r="2.1" />
      <circle cx="6.8" cy="18.1" r="2.1" />
      <circle cx="17.2" cy="18.1" r="2.1" />
      <path d="M6.8 8v8.1" />
      <path d="M17.2 16v-1.4a3.6 3.6 0 0 0-3.6-3.6H9.4" />
    </>
  ),
  bell: () => (
    <>
      <path d="M6.5 9.3a5.5 5.5 0 0 1 11 0c0 3.4.8 4.9 1.7 5.8.5.5.1 1.3-.6 1.3H5.4c-.7 0-1.1-.8-.6-1.3.9-.9 1.7-2.4 1.7-5.8Z" />
      <path d="M9.9 18.6a2.2 2.2 0 0 0 4.2 0" />
    </>
  ),
  search: () => (
    <>
      <circle cx="11" cy="11" r="6.3" />
      <path d="m15.7 15.7 3.8 3.8" />
    </>
  ),
  folder: () => (
    <path d="M3.4 7.1V6.6a2.4 2.4 0 0 1 2.4-2.4h3.3l2.2 2.4h7a2.4 2.4 0 0 1 2.4 2.4v9.7a2.4 2.4 0 0 1-2.4 2.4H5.8a2.4 2.4 0 0 1-2.4-2.4Z" />
  ),
  chevronDown: () => <path d="m6.8 9.4 5.2 5.2 5.2-5.2" />,
  sparkle: () => (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2.4c.8 5 3.6 7.8 8.6 8.6-5 .8-7.8 3.6-8.6 8.6-.8-5-3.6-7.8-8.6-8.6 5-.8 7.8-3.6 8.6-8.6Z"
    />
  ),
  send: () => <path d="M12 19.2V5.2M5.8 11.4 12 5.2l6.2 6.2" stroke-width="2" />,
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
