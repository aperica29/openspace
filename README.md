# OpenSpace

An app that helps college students and young adults discover **third spaces** (places that aren't home, class or work) where they feel comfortable meeting new people.

**Try the prototype:** https://aperica29.github.io/openspace/

It runs in any phone or laptop browser, with nothing to install and no sign-up. To see it with data in it, open the **You** tab, tap the gear, and choose **Load sample activity**.

<p>
<img src="docs/screenshots/10-home.png" width="18%" alt="Home screen with a weekly goal and places that are busy right now">
<img src="docs/screenshots/11-map.png" width="18%" alt="Map with a named, scored pin for each place">
<img src="docs/screenshots/12-place.png" width="18%" alt="Place page showing how many people are there now">
<img src="docs/screenshots/16-rank-pick-between-two.png" width="18%" alt="Ranking a place by choosing between two">
<img src="docs/screenshots/20-profile-you.png" width="18%" alt="Private profile page">
</p>

## What it does

- **Rank where you go.** Instead of star ratings, you say how a place felt and then choose between two places at a time. The app turns those choices into a ranked list with a score out of 10.
- **See who's there now.** Every place shows a live head count, the mood, what people are doing, and how many are open to chat. The map shows every place by name.
- **Stay private.** There are no public profiles and no followers. People are counted, never named. Your rankings, notes and visits are stored on your own device, and there are no accounts.
- **Get out more.** A weekly goal, a streak, and a private monthly recap.

## About the prototype

This is a design prototype made by Team Garnet for a university design course.

- The places, scores and crowd numbers are **sample data**. Nothing is sent to a server; everything you do is saved only in your browser or on your phone.
- The web version uses a simplified stand-in for the map. The iPhone version uses real Apple Maps.
- The brand uses Bagel Fat One and JetBrains Mono, with hand-drawn icons in the bottom bar.

Changes made after usability testing with six students:

| Problem found | Change |
|---|---|
| "Open to chat" was only a filter | Every place card and map pin shows an open-to-chat signal and a live count |
| Map pins had no names and couldn't be scoped | Pins are labelled, and an area filter covers campus and nearby neighbourhoods |
| Atmosphere tags were buried | Tags, price and hours appear on every place card |
| Add, save and dismiss were unlabelled icons | Those actions have labels, and Rank is the primary button |

## Run it yourself

You need [Node.js](https://nodejs.org) installed.

```bash
npm install
```

Run it in a browser:

```bash
npx expo start --web
```

Run it on an iPhone: install the Expo Go app, then start the server and scan the QR code it prints.

```bash
npx expo start --tunnel
```

## What's in this repo

| Path | What it is |
|---|---|
| `App.js` | App shell: tab bar, navigation, notifications |
| `src/screens.js` | Home, Lists, Search, Map, You and the place page |
| `src/onboarding.js` | The eight first-run steps |
| `src/sheets.js` | Bottom sheets: ranking, check-in, reports, collections |
| `src/more.js` | Settings, visit history, monthly recap, collections, add a place |
| `src/store.js` | App state, sample-data logic, ranking and scoring |
| `src/data.js` | The sample places |
| `src/theme.js`, `src/text.js` | Brand colours and fonts |
| `src/doodles.js` | Hand-drawn bottom bar icons |
| `src/maps.js`, `src/maps.web.js` | Real map on iPhone, stand-in map on web |
| `docs/screens/` | Every screen as an image |
| `docs/slides/` | The prototype slides from the final presentation |

The live prototype is served from the `gh-pages` branch, which holds the built website. To update it, run `npx expo export -p web` and publish the contents of `dist/` to that branch.

## Built with

[Expo](https://expo.dev) and React Native, written in plain JavaScript. The project started from the Expo template, whose licence is kept in `EXPO_TEMPLATE_LICENSE`.
