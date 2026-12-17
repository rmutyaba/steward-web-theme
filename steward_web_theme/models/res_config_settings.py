# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
from odoo import fields, models


class ResConfigSettings(models.TransientModel):
    _inherit = "res.config.settings"

    theme_brand_color = fields.Char(related="company_id.theme_brand_color", readonly=False)
    theme_primary_color = fields.Char(related="company_id.theme_primary_color", readonly=False)
    theme_accent_color = fields.Char(related="company_id.theme_accent_color", readonly=False)
    theme_home_background = fields.Image(related="company_id.theme_home_background", readonly=False)

    def action_theme_reset_colours(self):
        return self.company_id.action_theme_reset_colours()
