# dsh-pet · English Edition

English Edition fork of [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) (MIT License)

DeepSeek-chan is a blue-haired whale maid who hangs out in DeepSeek Harness or on your desktop. Right-click her to play an animation, start a chat, check your balance or weather, or let her take a nap.

## Preview

| In DeepSeek Harness (Full English Menu) | English Sticker & Idle Chatter Bubble |
| :---: | :---: |
| ![DeepSeek-chan in DeepSeek Harness](assets/screenshots/harness-menu-en.png) | ![English sticker bubble](assets/screenshots/sticker-bubble-en.png) |

### Sample Animations (115 total, including re-rendered English caption animations)

| What to Eat? | Deep Thoughts Out Loud | Coding on Laptop | Do a Lion Dance | Happy Hop |
| :---: | :---: | :---: | :---: | :---: |
| ![What to eat?](dsh-pet/assets/preview/shia-chishenme.gif) | ![Deep thoughts out loud](dsh-pet/assets/preview/shendu-sikao-suisuinian.gif) | ![Coding on laptop](dsh-pet/assets/preview/xie-daima.gif) | ![Do a lion dance](dsh-pet/assets/preview/wu-shitou.gif) | ![Happy hop](dsh-pet/assets/preview/dianji-huiying-kaixin-yuedong.gif) |

### 20 Custom English DeepSeek-chan Stickers

![20 Custom English DeepSeek-chan Stickers](assets/screenshots/stickers-20-en.png)

## Build from source

Install Node.js 22.12 or later and make sure `pnpm` is on your PATH. For Harness, use **0.2.2-rc.5**, the release pinned by this checkout’s plugin dependencies.

```sh
git clone https://github.com/OrangeOrcaDraws/dsh-pet.git
cd dsh-pet/dsh-pet
pnpm install --frozen-lockfile
npm run build
```

## Install in DeepSeek Harness

From the plugin directory used above, run the command for your profile:

```sh
# Desktop. Open the app once to create its profile, then quit it before installing.
dsh plugin --profile desktop add "file:$PWD"

# Web. Restart the web server after installing.
dsh plugin --profile web add "file:$PWD"
```

Reopen Desktop or start `dsh web`. One pet starts in the upper-right corner of the Harness window. The plugin includes 20 custom English DeepSeek-chan stickers, enabled by default for chat and idle chatter. Open **Pet Settings** to change the display location or turn off automatic stickers.

## Run on its own

Set the pet to **Desktop Only** or **Browser and Desktop** before running `npm run standalone`. See the [standalone setup](dsh-pet/README.md#standalone-desktop-mode) if you are starting without a Harness profile.

See the [plugin README](dsh-pet/README.md) for standalone options and development commands. The [upstream install notes](INSTALL.md) cover other installation methods.

[MIT License](LICENSE) · Original project and base assets by [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet). English stickers created for this fork.
