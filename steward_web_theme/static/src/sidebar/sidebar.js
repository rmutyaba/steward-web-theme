// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { Component, onWillUnmount, useState } from "@odoo/owl";
import { useBus, useService } from "@web/core/utils/hooks";
import { user } from "@web/core/user";

/** Strip of app icons on the left of the screen; large (icon and name) or small (icon only). */
export class StewardAppsSidebar extends Component {
    static template = "steward_web_theme.AppsSidebar";
    static props = {};

    setup() {
        this.theme = useService("steward_theme");
        this.menu = useService("menu");
        this.ui = useState(useService("ui"));
        this.state = useState({ size: this.theme.settings.sidebar });
        this.company = user.activeCompany;
        const render = () => this.render();
        this.env.bus.addEventListener("MENUS:APP-CHANGED", render);
        onWillUnmount(() => this.env.bus.removeEventListener("MENUS:APP-CHANGED", render));
        useBus(this.env.bus, "STEWARD_THEME:SETTINGS", () => {
            this.state.size = this.theme.settings.sidebar;
        });
    }

    get visible() {
        return this.state.size !== "hidden" && !this.ui.isSmall;
    }

    get apps() {
        return this.theme.getAppsAndMenus().apps;
    }

    get currentAppId() {
        return this.menu.getCurrentApp()?.id;
    }

    async open(app) {
        this.theme.closeHomeMenu();
        await this.menu.selectMenu(app.id);
    }

    async toggleSize() {
        const size = this.state.size === "large" ? "small" : "large";
        this.state.size = size;
        await this.theme.setSetting("sidebar", size);
    }
}
