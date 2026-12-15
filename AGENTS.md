# Vavaka web: instructions for coding agents

The website of the Malagasy Bahá'í prayer app Vavaka, at vavaka.app. Its reference is the Flutter app in
`vavaka/`, a submodule of [darijavan/vavaka](https://github.com/darijavan/vavaka): same design, texts and
animations. When the app changes, change the site to match. Read `README.md` for the commands.

## Rules

- Prayer texts are in Malagasy and only edited in darijavan/vavaka. Never change, translate or invent them,
  and never edit files inside `vavaka/`.
- UI texts are in Malagasy, in `lib/copy.ts`, the same as the app's `lib/copy.dart`. Privacy and contact
  texts exist only here. Keep the privacy page true when the site starts storing or sending anything.
- Settings stay in the Flutter web app's `localStorage` format (`flutter.<key>`, `lib/storage.ts`), so
  visitors keep their bookmarks and reminders.
- Don't add dependencies without being asked: the browser does most of what the site needs.
- Commit titles and pull request titles follow Conventional Commits.

## How it works

- `output: 'export'`: every page is static HTML, so nothing may depend on a server. Pages are built with the
  default settings; `lib/boot.ts` applies the saved ones before the first paint. Stores return `null`
  until hydration.
- `lib/navigation.ts` runs the page transitions (View Transitions API, animated in `app/globals.css`
  per platform, as Flutter does), remembers scroll positions and keeps each tab where it was. Use
  `push`, `goBack`, `openPrayer` and `PushLink` instead of the Next.js router.
- Windows from 720 by 360 px show the list and the reader side by side; the open prayer is `?prayer=` in the
  address. The size is in both `lib/navigation.ts` and the media queries of `app/globals.css`.
- `lib/material.ts` adds ripples to `.ink` elements and tooltips to `[data-tip]` ones.
- Browsers can't schedule notifications, so reminders only show while the site is open
  (`lib/notifications.ts`, `public/sw.js`).
- The service worker also keeps a copy of every page for when the connection is lost; the network always
  comes first. `scripts/offline.ts` lists the files after each build.
- Sizes were matched to the app to the pixel. Flutter rounds line heights to whole pixels, hence the CSS
  `round()`s.

Before a pull request, run `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e`.
