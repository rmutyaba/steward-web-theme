# Steward Theme for Odoo 16 Community

A free, modern back-end theme for Odoo 16 Community (this is the `16.0` branch; Odoo 19 is on `main`), from RBM Enterprise Solutions Ltd. It is the
theme of Steward ERP and Steward People, released on its own under LGPL-3 so anyone can use it.

![Home screen](docs/screenshots/home-screen.jpg)

| Search every app and menu from the home screen | Apps sidebar |
|---|---|
| ![Home screen search](docs/screenshots/home-search.jpg) | ![Apps sidebar](docs/screenshots/sidebar.jpg) |

| Company colours and home screen picture, in Settings |
|---|
| ![Theme settings](docs/screenshots/settings.jpg) |

## Features

- **Home screen.** Every app the user may open, full screen, on the company's brand colour or its
  own picture. Type to search apps and menus; arrow keys, Enter and Esc work as expected.
- **Apps sidebar.** Large, small or hidden, chosen by each user.
- **Company colours.** Brand, buttons and links, and highlight colours per company, applied as CSS
  variables when the page loads, so changing them needs no asset rebuild.
- **Full-screen pop-ups**, by button or always, per user.
- **Refresh, expand all and collapse all** buttons in lists.
- **Phone friendly.**
- **Extension points** for other modules: home screen panels and extra search results.

Details, the extension points and the field names are in
[steward_web_theme/README.md](steward_web_theme/README.md).

## Install

1. Put this repository (or just the `steward_web_theme` folder) on your Odoo add-ons path:

   ```bash
   git clone --branch 16.0 https://github.com/rmutyaba/steward-web-theme.git
   odoo-bin --addons-path=<odoo>/addons,<path>/steward-web-theme -d mydb -i steward_web_theme
   ```

2. Or update the Apps list in Odoo and install **Steward Theme**.

It depends only on `web`, `base_setup` and `mail`. It cannot be installed with the Enterprise web
client (`web_enterprise`), which has its own theme.

## Compatibility

| Branch | Odoo |
|---|---|
| `main` | 19.0 Community |
| `16.0` | 16.0 Community |

## Tests

```bash
pip install websocket-client      # needed by the browser tour
odoo-bin --addons-path=<odoo>/addons,. -d test -i steward_web_theme \
  --test-tags=/steward_web_theme --stop-after-init
```

With Chrome 158 and later, Odoo 16's
test runner reports an error *after* a passing tour, while clearing browser storage
(`127.0.0.1 is not a valid URL`); the log line `Tour steward_web_theme_tour succeeded` is the result
that counts.

The model tests and a browser tour (home screen, search, sidebar, refresh, expand and collapse,
dialogs) run on every push and pull request. CI fails if the tour is skipped, so a missing Chrome or
`websocket-client` cannot hide a broken theme.

## Used by Steward ERP and Steward People

This repository is the only copy of the theme. Steward ERP and Steward People install it from here
(Steward ERP lists it in `deploy/components.txt`, and its CI fetches it and fails if a copy of the
module appears in Steward ERP). Make every theme change here, in a pull request to this repository.

## Credits

The MuK Backend Theme by MuK IT showed what a good Community back-end theme should offer. Steward
Theme is a separate implementation written from scratch; it contains no MuK code.

## Licence

[LGPL-3](LICENSE) (the LGPL adds permissions to the GPL-3, which is in [COPYING](COPYING)). Copyright RBM Enterprise Solutions Ltd.
