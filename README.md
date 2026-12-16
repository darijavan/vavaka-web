# Vavaka web

The website of [Vavaka](https://github.com/darijavan/vavaka), the Malagasy Bahá'í prayer app:
[vavaka.app](https://vavaka.app). It looks, moves and behaves like the Flutter app, and is built
with Next.js as a static site, which keeps working offline after the first visit.

## Development

Needs Node 24 and pnpm. The prayers come from the app's repository, a submodule in `vavaka/`:

```sh
git submodule update --init
corepack enable
pnpm install
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm build` | Writes the static site to `out/` |
| `pnpm start` | Serves `out/` with the same addresses as Cloudflare Pages |
| `pnpm test` | Unit tests: prayers, search, reminders |
| `pnpm e2e` | Browser tests of the built site in Chromium, WebKit and Firefox (first run `pnpm exec playwright install`) |
| `pnpm lint`, `pnpm typecheck` | Static checks |

## Updating the prayers

Texts are only edited in [darijavan/vavaka](https://github.com/darijavan/vavaka). Once a day
Dependabot opens a pull request here that moves the submodule, and CI merges and deploys it when the tests
pass. If they fail, it stays open. To update sooner, use "Check for updates" under Insights > Dependency
graph > Dependabot, or do it by hand in a pull request:

```sh
git submodule update --remote vavaka
```

## Deployment

CI deploys `main` to the Cloudflare Pages project `vavaka` (vavaka.app), and each pull request from this
repository to `pr-<number>.vavaka.pages.dev`. It needs, in the repository's Actions settings:

- the secret `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with the permission Account > Cloudflare
  Pages > Edit. Without it CI skips the deployment with a warning;
- the variable `CLOUDFLARE_ACCOUNT_ID`.

To deploy again without a new commit, run the CI workflow on `main` from the Actions tab.

To roll back, choose an earlier deployment in the Cloudflare dashboard, under the project's deployments.

## License

[MIT](LICENSE) for the code. The fonts are under the SIL Open Font License (`app/fonts/*-OFL.txt`).
