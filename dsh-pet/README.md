# dsh-pet · English Edition

English Edition fork of [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) (MIT License)

DeepSeek-chan is an animated desktop companion for DeepSeek Harness Desktop, Harness Web, and standalone use. She can chat, act out your session’s progress, show balance and weather updates, and remind you about to-dos.

## Build and install

Use Node.js 22.12 or later, `pnpm` on your PATH, and DeepSeek Harness **0.2.2-rc.5** for the Desktop or Web profiles.

```sh
git clone https://github.com/OrangeOrcaDraws/dsh-pet.git
cd dsh-pet/dsh-pet
pnpm install --frozen-lockfile
npm run build

# Choose the profile you use. Open Desktop once and quit it before installing.
dsh plugin --profile desktop add "file:$PWD"
dsh plugin --profile web add "file:$PWD"
```

Run these commands from the inner `dsh-pet` directory, which contains `package.json` and the built `lib/` folder. Restart Desktop or `dsh web` after installing.

## Use the pet

- Right-click the pet to open **Animations**, **Chat**, **Idle Chatter**, **Check Balance**, **Check Weather**, and **To-dos**.
- Open **Pet Settings** in Harness to resize the pet in pixels or as a percentage of screen width, change its starting corner, and edit its persona.
- The plugin includes 20 custom English DeepSeek-chan stickers, enabled by default for chat and idle chatter.
- Chat and idle chatter use the configured model. Balance checks depend on your provider.

## Standalone desktop mode

The bundled pet starts in Harness only. For standalone use, set its display location to **Desktop Only** or **Browser and Desktop**. Without a Harness profile, create `$DSH_HOME/dsh-pet/main-config.jsonc` (`~/.dsh/dsh-pet/main-config.jsonc` when `DSH_HOME` is unset) with this configuration. If the file already exists, change the existing pet’s `display` field to `"desktop"`.

```json
{ "pets": [{ "id": "main", "name": "DeepSeek-chan", "display": "desktop" }] }
```

```sh
npm run standalone
```

This mode runs without Harness. It uses a compatible Electron executable for the desktop window. If Electron is already installed, set `DSH_PET_ELECTRON_PATH` to its executable, or run `npm run ensure:electron` to download it. Right-click the pet and choose **Open Settings** to configure a model provider and API key. To use a separate local data directory, set `DSH_HOME=/absolute/path` when you start the command. Quit from the system tray or press Ctrl+C in the terminal.

## Development

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

| Path                          | Purpose                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `src/host/`                   | Harness integration, HTTP routes, and model calls          |
| `src/client/`                 | Harness overlay, settings, and chat panel                  |
| `src/shared/`                 | Shared menus, animation labels, bubbles, and configuration |
| `src/standalone/`, `src/app/` | Standalone server, settings, and Electron app              |
| `runtime/electron-helper/`    | Desktop pet window and system tray                         |
| `assets/config.jsonc`         | Built-in pet, persona, and defaults                        |

The build writes the entry points and type declarations to `lib/` and the shared renderer bundle to `runtime/electron-helper/shared-core.js`.

[MIT License](LICENSE) · Original project and base assets by [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet). English stickers created for this fork.
