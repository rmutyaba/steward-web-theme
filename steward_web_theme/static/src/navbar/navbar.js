/** @odoo-module **/
// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { useService } from "@web/core/utils/hooks";
import { patch } from "@web/core/utils/patch";
import { NavBar } from "@web/webclient/navbar/navbar";

patch(NavBar.prototype, "steward_web_theme.NavBar", {
    setup() {
        this._super(...arguments);
        this.stewardTheme = useService("steward_theme");
    },
});
