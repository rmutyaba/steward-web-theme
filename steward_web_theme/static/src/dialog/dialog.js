// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
// Pop-up windows get a button to fill the screen; users can choose to always open them full screen.
import { useState } from "@odoo/owl";
import { Dialog } from "@web/core/dialog/dialog";
import { user } from "@web/core/user";
import { patch } from "@web/core/utils/patch";

patch(Dialog.prototype, {
    setup() {
        super.setup();
        const always = user.settings?.theme_dialog === "full";
        this.stDialog = useState({ full: always });
    },
    get stCanEnlarge() {
        return !this.isFullscreen && !["sm", "fs", "fullscreen"].includes(this.props.size);
    },
    stToggleFull() {
        this.stDialog.full = !this.stDialog.full;
    },
});
