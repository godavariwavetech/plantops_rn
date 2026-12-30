# Porting one prototype app to React Native

Source: `reference/<role>.js`. Lines 1 to ~2125 are the shared layer (already ported to `src/core/engine.js`, generated; read it only as needed).
Everything AFTER `function boot(app) {...}` is your role's prototype: its `APPS.<role>` definition, views (HTML strings), ACT/SUB/ON handlers and helpers.
Port ALL of it: every view, every button, every sheet/form, every validation, every audit() entry and side effect. Nothing dropped, same wording, same business rules.

Write exactly one file: `src/roles/<role>.js` (plain JS + JSX). Do not edit other files; do not install packages; do not run builds. C: drive is full, so write nothing outside D:\client.

## Module shape
```js
export default {
  name: 'Estate HQ',
  sub: () => '...',                  // optional header subtitle
  HeaderExtra: () => <.../>,         // optional, rendered at right of the account chip row (dark header)
  tabs: [{key, title, label?, icon, badge?: () => number, Component: ({nav}) => <Screen>...</Screen>}],
  details: {site: {title: 'Site' | (arg => string), Component: ({arg, nav}) => <Screen footer={...}>...</Screen>}},
};
```
nav: `nav.open(detailKey, arg)`, `nav.back()`, `nav.tab(tabKey)`. A prototype "parent" sub-view = a detail. The prototype's actionbar = `<Screen footer={...}>`. A FAB = a primary Button at the top of the screen.

## Data
`import {S, T as TODAY, U, job, unit, ...} from '../core/engine';` — note engine `T` is today's date string; alias it because the UI kit also exports `T` (Text).
Read engine.js export list (last line) and the function bodies you call. Never assign `S` or `TODAY`. Mutate objects inside S exactly as the prototype does, then call `commit()` (from '../store') — it saves and redraws. For UI-only state use React useState (preferred) rather than U. Screens re-render automatically on commit (the shell handles it); components inside sheets must call `useDB()` if they need to redraw on data change.
APP is set by the shell, so me()/myName()/scopeSites() work. Engine helpers that return HTML in the prototype (badge, kpi, chips, seg, opt, bars, trend, stepper, sheet, toast, emptyState, fifoTable, unitOpts, svg, esc) are NOT in the engine: use the UI kit; recreate fifoTable/unitOpts locally if needed (unitOpts -> array of [value,label] for Select). Never use esc() for display text.

## UI kit — `src/ui/index.js` (read it)
Screen, Card, Heading, KPIs, Badge, ListItem, Button, Chips, Segmented, Input, Select, Check, Search, Note, Empty, Bars, Trend, Stepper, Table, Photo, Row, T, Field, useColors, openSheet, closeSheet, toast, SheetButtons, Icon.
Sheets: `openSheet(title, function Body() { const [q,setQ] = useState(''); return (<View>...<SheetButtons submit="Save" onSubmit={...}/></View>); })`. Keep form state inside Body. Validation failures: `toast(msg,'bad')` and keep the sheet open; success: commit(), closeSheet(), toast().
`src/native.js`: shareText(title,text), shareCsv(name, rows[][]), printTable(title, head, rows), speak(text,'te'|'en'), takePhoto() -> uri|null, readText(uri), getLocation() -> {lat,lng,acc}|null.
File picking: `import {pick, keepLocalCopy} from '@react-native-documents/picker'` (const [f] = await pick({type: ['text/*', 'text/comma-separated-values']}); then readText(f.uri)).

## Quality
Client-facing: polished, consistent, comfortable spacing, large touch targets, matching the prototype's visual hierarchy. Use theme colors from useColors() (never hard-coded light colors) so dark mode works. Keep long lists bounded (slice as the prototype does). Code must be readable, not minified/transpiled style.
After writing, verify it parses: `node -e "require('@babel/parser').parse(require('fs').readFileSync('src/roles/<role>.js','utf8'),{sourceType:'module',plugins:['jsx']})"` and double-check every imported name exists in the module you import it from.
