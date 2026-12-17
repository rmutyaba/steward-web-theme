// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
// Messages (chatter) beside or below the form, as each user prefers.
// Automatic keeps the standard behaviour: beside the form on very wide screens only.
import { SIZES } from "@web/core/ui/ui_service";
import { user } from "@web/core/user";
import { patch } from "@web/core/utils/patch";
import { FormCompiler } from "@web/views/form/form_compiler";
import { FormController } from "@web/views/form/form_controller";
import { FormRenderer } from "@web/views/form/form_renderer";

export function chatterPreference() {
    return user.settings?.theme_chatter || "auto";
}

/** Whether a form of this size is laid out side by side (form left, messages right). */
export function useSideLayout(size, inDialog, preference = chatterPreference()) {
    if (inDialog) {
        return false;
    }
    if (preference === "bottom") {
        return false;
    }
    if (preference === "side") {
        return size >= SIZES.XL;
    }
    return size === SIZES.XXL;
}

const TO_BOTTOM = { SIDE_CHATTER: "BOTTOM_CHATTER", EXTERNAL_COMBO_XXL: "EXTERNAL_COMBO", COMBO: "BOTTOM_CHATTER" };
const TO_SIDE = { BOTTOM_CHATTER: "SIDE_CHATTER", EXTERNAL_COMBO: "EXTERNAL_COMBO_XXL" };

patch(FormController.prototype, {
    get className() {
        const result = super.className;
        const preference = chatterPreference();
        if (preference === "auto") {
            return result;
        }
        delete result["o_xxl_form_view h-100"];
        if (useSideLayout(this.ui.size, this.env.inDialog, preference)) {
            result["o_xxl_form_view h-100"] = true;
        }
        return result;
    },
});

// The form itself switches between stacked and side by side on the same rule.
const SIZE_TEST = `__comp__.uiService.size < ${SIZES.XXL} ?`;
patch(FormCompiler.prototype, {
    compileForm(el, params) {
        const form = super.compileForm(el, params);
        const classes = form.getAttribute("t-attf-class");
        if (classes?.includes(SIZE_TEST)) {
            form.setAttribute("t-attf-class", classes.replace(SIZE_TEST, "!__comp__.stSideLayout() ?"));
        }
        return form;
    },
});

patch(FormRenderer.prototype, {
    stSideLayout() {
        const preference = chatterPreference();
        if (preference === "auto") {
            return this.uiService.size >= SIZES.XXL;
        }
        return useSideLayout(this.uiService.size, this.env.inDialog, preference);
    },
    mailLayout(hasAttachmentContainer) {
        const layout = super.mailLayout(hasAttachmentContainer);
        const preference = chatterPreference();
        if (preference === "bottom") {
            return TO_BOTTOM[layout] || layout;
        }
        if (preference === "side" && useSideLayout(this.uiService.size, this.env.inDialog, preference)) {
            return TO_SIDE[layout] || layout;
        }
        return layout;
    },
});
