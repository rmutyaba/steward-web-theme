# Steward Theme

A free, modern back-end theme for Odoo 18 Community, from RBM Enterprise Solutions Ltd. It is the
theme of Steward ERP and Steward People, released on its own under LGPL-3 so anyone can use it.

## What it does

- **Home screen.** A full-screen grid of every app the user may open, on the company's brand colour
  or its own picture. Start typing to search every app and menu; arrow keys and Enter open a result,
  Esc closes. The bare web client address opens it, like a desktop.
- **Apps sidebar.** App icons down the left side, with the current app marked. Each user picks
  large (icon and name), small (icon only) or hidden; a button at the bottom switches size.
- **Company colours.** Brand, button/link and highlight colours, plus a home screen picture, per
  company in Settings. They are applied as CSS variables when the page loads, so changing them
  needs no asset rebuild and each company in a multi-company database keeps its own look. Text on
  the brand colour switches between white and dark automatically for contrast. On Odoo 18 the
  Steward palette is also compiled into the stylesheet, so record links, status bars and tabs
  are blue from the start.
- **Messages position.** Per user: automatic, beside the form (from laptop widths) or below it.
- **Pop-ups.** A button in every dialog enlarges it to full screen and back; users can choose to
  open every dialog full screen.
- **List tools.** A refresh button in the control panel; expand all and collapse all for grouped
  lists.
- **Phones.** Home screen tiles resize, and the sidebar steps aside on small screens.

User choices live in `res.users.settings` (fields `theme_sidebar`, `theme_chatter`,
`theme_dialog`) and are also shown on the **Screen** tab of My Preferences.

## Extending the home screen

Other modules can add to the home screen without patching it:

- **`steward_home_panels`** (registry category): `{ Component, sequence }`. Each panel is drawn
  above the app grid and gets a `close` prop. When any panel is present, the app grid folds behind
  an **All apps** button. Steward ERP's Today panel uses this.
- **`steward_home_search`** (registry category): an async function `(env, query)` that returns a
  list of `{ id, name, hint, icon, action }`. Results are shown under the menu matches; selecting one
  runs `action` through the action service.

## Install

Add the folder to your add-ons path and install **Steward Theme**. It depends only on `web`,
`base_setup` and `mail`, and cannot be installed alongside the Enterprise web client.

## Tests

`--test-tags /steward_web_theme` runs model tests and a browser tour of the home screen, search,
sidebar, refresh, expand and collapse, and dialogs. The tour needs Chrome and the
`websocket-client` Python package.

## Credits

The MuK Backend Theme by MuK IT showed what a good Community back-end theme should offer. Steward
Theme is a separate implementation written from scratch; it contains no MuK code.

## Licence

LGPL-3. Copyright RBM Enterprise Solutions Ltd.
