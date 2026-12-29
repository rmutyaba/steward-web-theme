# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
from odoo import fields, models

SIDEBAR = [("large", "Large"), ("small", "Small"), ("hidden", "Hidden")]
DIALOG = [("normal", "Normal"), ("full", "Full screen")]


class ResUsersSettings(models.Model):
    _inherit = "res.users.settings"

    theme_sidebar = fields.Selection(SIDEBAR, string="Apps Sidebar", default="large", required=True)
    theme_dialog = fields.Selection(DIALOG, string="Pop-up Size", default="normal", required=True)

    def _res_users_settings_format(self, fields_to_format=None):
        # Discuss sends these settings to its own JS model, which knows only
        # its own fields; the theme reads its settings from the session.
        if not fields_to_format:
            fields_to_format = [
                name for name, field in self._fields.items()
                if (name == "id" or not field.automatic) and not name.startswith("theme_")
            ]
        return super()._res_users_settings_format(fields_to_format)
