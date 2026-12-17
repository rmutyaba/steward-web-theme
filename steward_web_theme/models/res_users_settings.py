# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
from odoo import fields, models

SIDEBAR = [("large", "Large"), ("small", "Small"), ("hidden", "Hidden")]
CHATTER = [("auto", "Automatic"), ("side", "Beside the form"), ("bottom", "Below the form")]
DIALOG = [("normal", "Normal"), ("full", "Full screen")]


class ResUsersSettings(models.Model):
    _inherit = "res.users.settings"

    theme_sidebar = fields.Selection(SIDEBAR, string="Apps Sidebar", default="large", required=True)
    theme_chatter = fields.Selection(CHATTER, string="Messages Position", default="auto", required=True)
    theme_dialog = fields.Selection(DIALOG, string="Pop-up Size", default="normal", required=True)
