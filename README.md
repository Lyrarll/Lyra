<img src="https://raw.githubusercontent.com/Lyrarll/Lyra/main/assets/header.jpg" alt="The Lyra logo next to a Steam library in midnight blue" width="100%">

# Lyra

Lyra is a [Millennium](https://steambrew.app) theme that turns Steam midnight blue, with rounded glass panels and the ice blue of the star Vega. When Steam starts, the constellation Lyra becomes a lyre of light around your avatar.

## Install
Lyra needs [Millennium](https://steambrew.app), so install that first.

### By hand
Lyra is not in Millennium's theme catalog yet. Until it is, install it like this:

1. [Download Lyra as a ZIP file](https://github.com/Lyrarll/Lyra/archive/refs/heads/main.zip) and extract it.
2. Find the folder `Lyra-main` that has `skin.json` directly inside, and rename it to `Lyra`.
3. Move it into the `millennium\themes` folder of your Steam installation, usually `C:\Program Files (x86)\Steam\millennium\themes`.
4. Restart Steam, open Millennium's settings, go to **Themes** and choose **Lyra**.

To update, do the same again and replace the old `Lyra` folder.

### From the catalog
Once Lyra is in the catalog:

1. Open Lyra on steambrew.app and click **Copy Theme ID**.
2. In Steam, open Millennium's settings, go to **Themes** → **Install a theme** and paste the ID. Then choose **Lyra**.

### Updates

Lyra tells you when a new version is out: once a day it reads the version number from this page on GitHub and shows a card at the bottom right. Nothing else about you or your PC is sent along. Your settings, background picture and welcome sound stay when you update.

## What Lyra adds
Lyra is based on [Penumbra](https://github.com/nonsonoAxel/Penumbra) by **nonsonoAxel**. The layout and most features come from there. New in Lyra:

### Look
- **Its own style**: colors, logo, greetings and a startup animation with a lyre of light.
- **Colors**: ready-made palettes, any color you like, or the main color of your background picture.
- **Saved looks**: keep up to 12 and switch with one click, or let Lyra switch at the times you set.
- **Share your look**: copy it as a short code for friends who use Lyra.
- **Effects**: snow, rain, stars, fireflies, petals or leaves over your background, or whatever fits the season.
- **Game start animation**: the cover flies to the middle and turns into sparks.
- **Rest screen**: after a few minutes without input only your background and a large clock stay.
- **Every animation has a switch**, so you only keep what you like.
- **Welcome sound**: your own sound when Steam opens. You choose which part of a song plays.

### Backgrounds
- **Your own pictures and videos**: up to 12, from a subtle tint up to the whole window. A frame sets which part shows.
- **Automatic change**: a new one at every Steam start, or by time of day.
- **Background per game**: a game's page can show the picture of that game, or one of yours.
- **Store and Community**: your background shows there too, a video as a still picture. It is handed to those pages inside Steam and never uploaded by Lyra.

### Island
A clock in the title bar. Click it for:

- **Downloads**: progress and time left, with a pause button.
- **Your games**: pin your favorites, roll the dice for a random game (a quick round, not played in a while, or never started), or see every game you have never started.
- **Offers**: current Steam deals. Games from your wishlist come first if your wishlist is public.
- **Friends**: who is online. A click opens the chat.
- **Playtime**: how long you have been playing, with a reminder after 1, 2 or 3 hours if you want one.
- **Recap and countdowns**: your week in games, and the days left until dates you set.
- **Quiet mode**: hides offers, news, friends and effects.

### Profile and games
- **Workshop editor**: cuts a picture, GIF or video into 5 parts for the workshop showcase on your profile. Save them as a ZIP file or upload them to your Steam workshop. Direct upload is not an official Steam feature and is at your own risk.
- **Artwork editor**: the same for the Artwork and Featured Artwork showcases, with 9 frames, 12 effects and 4 movements that turn a picture into a looping GIF. Pick the frame color and glow, and use a Steam profile background as a template (adult ones are left out). Save the files or upload them to Steam, the same way as the workshop parts.
- **Cut out a person**: outline or erase by hand, or let a small AI find the person. It runs on your PC and your picture is never uploaded. Place the person in front of a Steam background or in front of the frame. The first use loads about 15 MB once: the model from huggingface.co and its runtime from cdn.jsdelivr.net.
- **Stars and notes**: rate a game and write a note on its library page.
- **Profile links**: open a player's Rocket League Tracker page, or SteamProfile.io, in your browser. Lyra is not affiliated with either site.

### Handy buttons
- **Quick search**: `Ctrl+K` finds games, friends, looks and commands. You can choose other keys.
- **Restart button**: restarts Steam. Click it twice, so it never happens by accident.
- **Copy button**: copies the ID or name from the address bar.
- **Back and forward arrows**, and a click on your profile picture opens your profile.
- **Account window**: matches the theme.
- **Backup**: all of Lyra in one file, with settings, looks, notes, pictures, videos and sound.

## Settings
Press `Ctrl+Shift+A` for Lyra Studio. All settings are there, with a search box and the news of every release. It is in English, or in German when Steam is.

## Credits
| Part | Author | License |
|---|---|---|
| [Penumbra](https://github.com/nonsonoAxel/Penumbra), the theme Lyra is based on | nonsonoAxel | MIT, see `LICENSE` |
| [hls.js](https://github.com/video-dev/hls.js) | Dailymotion and contributors | Apache 2.0, see `vendor/hls/LICENSE` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) | Microsoft | MIT, see `vendor/ort/LICENSE` |
| [U²-Net](https://github.com/xuebinqin/U-2-Net) (small model, loaded on first use) | Xuebin Qin and others | Apache 2.0 |
| [Poppins](https://fonts.google.com/specimen/Poppins) | Indian Type Foundry | SIL Open Font License 1.1 |

The game titles and covers in the picture above are made up.

Steam is a trademark of Valve Corporation. This theme is not affiliated with Valve.
