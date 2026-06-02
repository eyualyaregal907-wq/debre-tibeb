# Qurban — Holy Communion Tracker

A personal spiritual-preparation Progressive Web App for the **Ethiopian Orthodox
Tewahedo Church**, focused on preparing for **Holy Communion (Qurban / ቁርባን)**.

It helps you keep your fast, track your confession, follow a daily prayer rule
(e.g. _Wudase Mariam_), and stay aware of the Church's feasts and fasting
periods — all stored privately on your device and installable on your phone.

## Features

- **Dashboard** — a "Communion readiness" overview combining confession recency,
  fasting adherence, prayer-rule completion and recent reflection, plus your
  current fast streak and today's observance.
- **Tracking** — a monthly fasting log, confession records (date, father
  confessor, private notes) and a log of Holy Communion received.
- **Calendar** — major feasts and fasting periods of the Ethiopian Orthodox
  Tewahedo Church, including movable feasts computed from Fasika (Orthodox
  Easter) and the weekly Wednesday/Friday fast. Dates are shown in both the
  Gregorian and Ethiopian (Ge'ez) calendars.
- **Prayer Journal** — log the prayers of your daily rule, write gratitude and
  reflection, and note your spiritual focus, with a history of past entries.
- **Settings** — set your name, define your personal prayer rule, adjust the
  fasting window, and export or reset your data.
- **PWA** — installable, works offline, with an app icon and theme reflecting
  the gold / white / deep-red tradition.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox service worker)

All data is stored locally in the browser (`localStorage`); there is no backend.

## Getting started

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # type-check + production build
npm run preview    # preview the production build
npm run lint       # eslint
```

## Project structure

```
src/
  components/      # Layout, nav, shared UI (cards, buttons), icons, progress ring
  lib/
    ethiopianCalendar.ts  # Gregorian <-> Ethiopian (Ge'ez) date conversion
    calendarData.ts       # feast/fast generation + Orthodox Easter computus
    prayers.ts            # prayer-rule definitions (Wudase Mariam, etc.)
    storage.ts            # localStorage-backed state hook
    useData.ts            # typed data hooks + communion-readiness logic
    date.ts               # date helpers
  pages/           # Dashboard, Tracking, CalendarPage, Journal, Settings
  types.ts
```

## A note on liturgical accuracy

The calendar covers the major fixed and movable feasts and the principal fasting
periods. The Ethiopian Orthodox liturgical calendar is rich and detailed, and
local parish practice varies. **Always follow the guidance of your father
confessor and parish** for the precise observance of fasts and for partaking of
the Holy Mysteries. Contributions to improve calendar accuracy are welcome.
