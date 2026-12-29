/** @odoo-module **/
// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
// Pop-up windows get a button to fill the screen; users can choose to always open them full screen.
import { useState } from "@odoo/owl";
import { Dialog } from "@web/core/dialog/dialog";
import { session } from "@web/session";
import { patch } from "@web/core/utils/patch";

patch(Dialog.prototype, "steward_web_theme.Dialog", {
    setup() {
        this._super(...arguments);
        const always = session.steward_theme?.settings?.dialog === "full";
        this.stDialog = useState({ full: always });
    },
    get stCanEnlarge() {
        return !this.isFullscreen && !["sm", "fs", "fullscreen"].includes(this.props.size);
    },
    stToggleFull() {
        this.stDialog.full = !this.stDialog.full;
    },
});
