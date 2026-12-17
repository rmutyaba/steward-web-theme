// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { Component, onMounted, onPatched, useExternalListener, useRef, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { fuzzyLookup } from "@web/core/utils/search";
import { user } from "@web/core/user";

const MAX_MENUS = 12;
const SEARCH_DELAY = 250;

/**
 * Other modules extend the home screen through two registries:
 *
 * - ``steward_home_panels``: components shown above the apps when nothing is typed
 *   (``{ Component, sequence }``), for example a "Today" panel of work waiting;
 * - ``steward_home_search``: async functions ``(env, query) => [{ id, label, sub, icon, action }]``
 *   that add records (a student, an applicant) to the search results.
 */
export const homePanels = registry.category("steward_home_panels");
export const homeSearch = registry.category("steward_home_search");

/** Full-screen home screen: every app as a tile, plus search across apps and menus. */
export class StewardHomeMenu extends Component {
    static template = "steward_web_theme.HomeMenu";
    static props = {};

    setup() {
        this.theme = useService("steward_theme");
        this.menu = useService("menu");
        this.action = useService("action");
        this.themeState = useState(this.theme.state);
        this.state = useState({ query: "", focus: 0, records: [], showApps: false });
        this.searchTimer = null;
        this.input = useRef("input");
        this.company = user.activeCompany;
        useExternalListener(window, "keydown", this.onWindowKeydown, { capture: true });
        onMounted(() => this.focusInput());
        onPatched(() => this.focusInput());
    }

    get isOpen() {
        return this.themeState.homeMenuOpen;
    }

    get data() {
        return this.theme.getAppsAndMenus();
    }

    get apps() {
        const apps = this.data.apps;
        const query = this.state.query.trim();
        if (!query) {
            return apps;
        }
        return fuzzyLookup(query, apps, (app) => app.label);
    }

    /** Extra panels (in sequence order); none when the user is searching. */
    get panels() {
        if (this.state.query.trim()) {
            return [];
        }
        return homePanels.getAll().slice().sort((a, b) => (a.sequence || 10) - (b.sequence || 10));
    }

    /** With panels, the app tiles fold behind "All apps" until asked for. */
    get appsFolded() {
        return Boolean(this.panels.length) && !this.state.showApps && !this.state.query.trim();
    }

    toggleApps() {
        this.state.showApps = !this.state.showApps;
    }

    get menuItems() {
        const query = this.state.query.trim();
        if (!query) {
            return [];
        }
        const items = fuzzyLookup(query, this.data.menuItems, (item) =>
            item.parents ? `${item.parents} / ${item.label}` : item.label
        );
        return items.slice(0, MAX_MENUS);
    }

    /** Everything that can be opened, in display order, for keyboard navigation. */
    get results() {
        const apps = this.appsFolded ? [] : this.apps;
        return [...apps, ...this.menuItems, ...this.state.records];
    }

    get visibleApps() {
        return this.appsFolded ? [] : this.apps;
    }

    /** Ask every search provider for records matching the query (debounced). */
    searchRecords(query) {
        clearTimeout(this.searchTimer);
        if (query.trim().length < 2 || !homeSearch.getAll().length) {
            this.state.records = [];
            return;
        }
        this.searchTimer = setTimeout(async () => {
            const lists = await Promise.all(
                homeSearch.getAll().map((provider) => provider(this.env, query.trim()).catch(() => []))
            );
            if (this.state.query === query) {
                this.state.records = lists.flat();
            }
        }, SEARCH_DELAY);
    }

    get backgroundStyle() {
        const url = this.theme.backgroundUrl;
        return url ? `background-image: url('${url}');` : "";
    }

    focusInput() {
        if (this.isOpen && this.input.el && document.activeElement !== this.input.el && !this.env.isSmall) {
            this.input.el.focus();
        }
    }

    close() {
        clearTimeout(this.searchTimer);
        this.state.records = [];
        this.state.showApps = false;
        this.state.query = "";
        this.state.focus = 0;
        this.theme.closeHomeMenu();
    }

    async open(item) {
        this.close();
        if (item.action) {
            await this.action.doAction(item.action, { clearBreadcrumbs: true });
            return;
        }
        await this.menu.selectMenu(item.id);
    }

    onInput(ev) {
        this.state.query = ev.target.value;
        this.state.focus = 0;
        this.searchRecords(this.state.query);
    }

    onWindowKeydown(ev) {
        if (!this.isOpen) {
            return;
        }
        const results = this.results;
        const columns = this.columns();
        switch (ev.key) {
            case "Escape":
                ev.preventDefault();
                ev.stopPropagation();
                if (this.state.query) {
                    this.state.query = "";
                    this.state.records = [];
                } else {
                    this.close();
                }
                return;
            case "Enter":
                if (results[this.state.focus]) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    this.open(results[this.state.focus]);
                }
                return;
            case "ArrowRight":
                this.moveFocus(1, results.length, ev);
                return;
            case "ArrowLeft":
                this.moveFocus(-1, results.length, ev);
                return;
            case "ArrowDown":
                this.moveFocus(this.state.focus < this.visibleApps.length ? columns : 1, results.length, ev);
                return;
            case "ArrowUp":
                this.moveFocus(this.state.focus < this.visibleApps.length ? -columns : -1, results.length, ev);
                return;
        }
    }

    moveFocus(step, count, ev) {
        if (!count) {
            return;
        }
        ev.preventDefault();
        this.state.focus = Math.min(Math.max(this.state.focus + step, 0), count - 1);
    }

    /** Number of tiles per row, read from the rendered grid. */
    columns() {
        const tiles = [...document.querySelectorAll(".st_home_menu .st_app")];
        if (tiles.length < 2) {
            return 1;
        }
        const top = tiles[0].offsetTop;
        const index = tiles.findIndex((tile) => tile.offsetTop !== top);
        return index === -1 ? tiles.length : index;
    }
}

registry.category("main_components").add("StewardHomeMenu", { Component: StewardHomeMenu });
