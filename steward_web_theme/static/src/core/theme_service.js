// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { reactive } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { router } from "@web/core/browser/router";
import { user } from "@web/core/user";
import { session } from "@web/session";
import {
    computeAppsAndMenuItems,
    reorderApps,
} from "@web/webclient/menus/menu_helpers";

export const DEFAULT_COLOURS = { brand: "#282B90", primary: "#156EC4", accent: "#00A8E1" };

/** "#282B90" -> [40, 43, 144]; anything unreadable gives null. */
export function hexToRgb(hex) {
    const match = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!match) {
        return null;
    }
    const value = parseInt(match[1], 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb) {
    return "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Mix a colour with black (amount < 0) or white (amount > 0); amount between -1 and 1. */
export function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    const target = amount < 0 ? 0 : 255;
    const weight = Math.abs(amount);
    return toHex(rgb.map((c) => c + (target - c) * weight));
}

/** Text colour that reads well on the given background (WCAG relative luminance). */
export function readableOn(hex) {
    const [r, g, b] = hexToRgb(hex).map((c) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.4 ? "#1F2933" : "#FFFFFF";
}

/** Write the company colours as CSS variables on the page root. */
export function applyColours(colours, root = document.documentElement) {
    const values = {};
    for (const key of ["brand", "primary", "accent"]) {
        const hex = hexToRgb(colours?.[key]) ? colours[key] : DEFAULT_COLOURS[key];
        values[`--st-${key}`] = hex;
        values[`--st-${key}-rgb`] = hexToRgb(hex).join(", ");
        values[`--st-${key}-dark`] = shade(hex, -0.18);
        values[`--st-${key}-light`] = shade(hex, 0.85);
        values[`--st-on-${key}`] = readableOn(hex);
    }
    // The framework's style sheets read these at run time (its variables have no "bs-" prefix).
    const hover = values["--st-primary-dark"];
    Object.assign(values, {
        "--primary": values["--st-primary"],
        "--primary-rgb": values["--st-primary-rgb"],
        "--link-color": values["--st-primary"],
        "--link-color-rgb": values["--st-primary-rgb"],
        "--link-hover-color": hover,
        "--link-hover-color-rgb": hexToRgb(hover).join(", "),
    });
    for (const [name, value] of Object.entries(values)) {
        root.style.setProperty(name, value);
    }
    return values;
}

export const themeService = {
    dependencies: ["menu"],
    start(env, { menu }) {
        const companies = session.steward_theme?.companies || {};
        const companyId = user.activeCompany?.id;
        const company = companies[companyId] || Object.values(companies)[0] || DEFAULT_COLOURS;
        applyColours(company);
        document.body.classList.add("st_theme");

        const state = reactive({ homeMenuOpen: false });

        // Opening the bare web client address shows the home screen, like a desktop.
        let firstScreen = !router.current.action && !router.current.model && !router.current.actionStack?.length;
        env.bus.addEventListener("ACTION_MANAGER:UI-UPDATED", () => {
            state.homeMenuOpen = firstScreen;
            firstScreen = false;
        });

        return {
            company,
            state,
            get backgroundUrl() {
                if (!company.background || !companyId) {
                    return false;
                }
                return `/web/image/res.company/${companyId}/theme_home_background?unique=${company.unique}`;
            },
            get settings() {
                return {
                    sidebar: user.settings?.theme_sidebar || "large",
                    chatter: user.settings?.theme_chatter || "auto",
                    dialog: user.settings?.theme_dialog || "normal",
                };
            },
            async setSetting(key, value) {
                // Odoo 18 stores the new value once the server has saved it.
                await user.setUserSettings(`theme_${key}`, value);
                env.bus.trigger("STEWARD_THEME:SETTINGS");
            },
            /** Apps (in the user's order) and every menu that opens a screen, for the home screen. */
            getAppsAndMenus() {
                const { apps, menuItems } = computeAppsAndMenuItems(menu.getMenuAsTree("root"));
                const order = JSON.parse(user.settings?.homemenu_config || "null");
                if (order) {
                    reorderApps(apps, order);
                }
                return { apps, menuItems };
            },
            openHomeMenu() {
                state.homeMenuOpen = true;
            },
            closeHomeMenu() {
                state.homeMenuOpen = false;
            },
            toggleHomeMenu() {
                state.homeMenuOpen = !state.homeMenuOpen;
            },
        };
    },
};

registry.category("services").add("steward_theme", themeService);
