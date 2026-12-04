# Third-party notices

Components shipped in the built site (versions from `package-lock.json` at release):

| Component | Version | Licence | Use |
|---|---|---|---|
| React, React DOM | 19.3.1 | MIT | User interface |
| Motion | 12.43.0 | MIT | Animations (off when reduced motion is requested) |
| three.js | 0.186.1 | MIT | Optional 3D hero on wide screens |
| Lucide React | 0.546.0 | ISC | Icons |
| Inter (via @fontsource-variable/inter) | 5.3.0 | SIL Open Font License 1.1 | Body font, self-hosted |
| Plus Jakarta Sans (via @fontsource-variable/plus-jakarta-sans) | 5.3.0 | SIL Open Font License 1.1 | Heading font, self-hosted |

Build and test tools (not shipped): Vite (MIT), Tailwind CSS (MIT), TypeScript (Apache-2.0),
oxlint (MIT), playwright-core (Apache-2.0), axe-core (MPL-2.0).

Each package's full licence text is in its folder under `node_modules/` after `npm ci`.
