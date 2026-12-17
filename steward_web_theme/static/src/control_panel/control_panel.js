// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
// Control panel extras: a refresh button, and expand or collapse every group of a grouped list.
import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import { ControlPanel } from "@web/search/control_panel/control_panel";

/** Open every folded group, level by level, loading each level in parallel. */
export async function expandGroups(groups) {
    const folded = groups.filter((group) => group.isFolded);
    await Promise.all(folded.map((group) => group.toggle()));
    const nested = groups.flatMap((group) => (group.list.isGrouped ? group.list.groups : []));
    if (nested.length) {
        await expandGroups(nested);
    }
}

/** Fold every open top-level group. */
export async function collapseGroups(groups) {
    await Promise.all(groups.filter((group) => !group.isFolded).map((group) => group.toggle()));
}

patch(ControlPanel.prototype, {
    get stCanRefresh() {
        if (this.env.isSmall || this.env.config.viewSubType === "base_settings") {
            return false;
        }
        return ["list", "kanban", "form", "pivot", "graph", "calendar", "activity"].includes(this.env.config.viewType);
    },
    get stCanGroupToggle() {
        return (
            this.env.config.viewType === "list" &&
            !!this.env.model?.root?.isGrouped &&
            this.env.searchModel?.groupBy?.length > 0
        );
    },
    get stRefreshTitle() {
        return _t("Reload this screen");
    },
    async stRefresh() {
        const pager = this.pagerProps;
        if (this.env.config.viewType === "form" && pager?.onUpdate) {
            // Reloading through the pager keeps the form's own rules about unsaved changes.
            await pager.onUpdate({ offset: pager.offset, limit: pager.limit });
        } else if (this.env.searchModel) {
            this.env.searchModel.search();
        }
    },
    async stExpandAll() {
        const root = this.env.model.root;
        await expandGroups(root.groups);
        this.env.model.notify();
    },
    async stCollapseAll() {
        const root = this.env.model.root;
        await collapseGroups(root.groups);
        this.env.model.notify();
    },
});
