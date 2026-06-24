export function FumadocsStylesheet() {
  return (
    <>
      {/* Fumadocs ships global Tailwind v4-oriented CSS, including base img rules.
          Keep it isolated to the docs route and update the sync script if this
          generated stylesheet path changes. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/fumadocs-style.css" />
    </>
  );
}
