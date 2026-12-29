# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
from odoo import api, fields, models

from .res_users_settings import DIALOG, SIDEBAR

THEME_FIELDS = ("theme_sidebar", "theme_dialog")


class ResUsers(models.Model):
    _inherit = "res.users"

    # Stored on res.users.settings (read by the web client at start-up); shown here for the Preferences form.
    theme_sidebar = fields.Selection(SIDEBAR, string="Apps Sidebar", compute="_compute_theme", inverse="_inverse_theme")
    theme_dialog = fields.Selection(DIALOG, string="Pop-up Size", compute="_compute_theme", inverse="_inverse_theme")

    @property
    def SELF_READABLE_FIELDS(self):
        return super().SELF_READABLE_FIELDS + list(THEME_FIELDS)

    @property
    def SELF_WRITEABLE_FIELDS(self):
        return super().SELF_WRITEABLE_FIELDS + list(THEME_FIELDS)

    @api.depends("res_users_settings_ids")
    def _compute_theme(self):
        for user in self:
            settings = user.sudo().res_users_settings_id
            user.theme_sidebar = settings.theme_sidebar or "large"
            user.theme_dialog = settings.theme_dialog or "normal"

    def _inverse_theme(self):
        settings_model = self.env["res.users.settings"].sudo()
        for user in self:
            settings = settings_model._find_or_create_for_user(user)
            settings.write({fname: user[fname] for fname in THEME_FIELDS if user[fname]})

    def steward_theme_set(self, key, value):
        """Save one screen preference from the web client (Odoo 16 has no user settings service)."""
        allowed = {"sidebar": dict(SIDEBAR), "dialog": dict(DIALOG)}
        if key not in allowed or value not in allowed[key]:
            return False
        settings = self.env["res.users.settings"].sudo()._find_or_create_for_user(self.env.user)
        settings.write({f"theme_{key}": value})
        return True

    def preference_save(self):
        # Screen preferences change the page layout: reload the whole page, not only the context.
        super().preference_save()
        return {"type": "ir.actions.client", "tag": "reload"}
