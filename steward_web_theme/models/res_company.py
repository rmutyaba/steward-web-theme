# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import re

from odoo import _, api, fields, models
from odoo.exceptions import ValidationError

# Steward palette: navy, teal and gold.
DEFAULT_BRAND = "#282B90"
DEFAULT_PRIMARY = "#156EC4"
DEFAULT_ACCENT = "#00A8E1"
COLOUR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
COLOUR_FIELDS = ("theme_brand_color", "theme_primary_color", "theme_accent_color")


class ResCompany(models.Model):
    _inherit = "res.company"

    theme_brand_color = fields.Char(
        string="Brand Colour",
        default=DEFAULT_BRAND,
        help="Top bar (shading into the button colour), apps sidebar and home screen.",
    )
    theme_primary_color = fields.Char(
        string="Button Colour",
        default=DEFAULT_PRIMARY,
        help="Main buttons, links and selected items.",
    )
    theme_accent_color = fields.Char(
        string="Highlight Colour",
        default=DEFAULT_ACCENT,
        help="The line under the top bar and small highlights such as the current app in the sidebar.",
    )
    theme_home_background = fields.Image(
        string="Home Screen Picture",
        max_width=2560,
        max_height=1600,
        help="Shown behind the app icons on the home screen. Leave empty for a plain brand colour background.",
    )

    @api.constrains(*COLOUR_FIELDS)
    def _check_theme_colours(self):
        for company in self:
            for fname in COLOUR_FIELDS:
                value = company[fname]
                if value and not COLOUR_RE.match(value):
                    raise ValidationError(
                        _("%(field)s must be a colour like #282B90.", field=self._fields[fname].string)
                    )

    def _theme_info(self):
        """Colours and home picture of each company, as the web client needs them."""
        return {
            company.id: {
                "brand": company.theme_brand_color or DEFAULT_BRAND,
                "primary": company.theme_primary_color or DEFAULT_PRIMARY,
                "accent": company.theme_accent_color or DEFAULT_ACCENT,
                "background": bool(company.theme_home_background),
                "unique": company.write_date and str(int(company.write_date.timestamp())) or "",
            }
            for company in self
        }

    def action_theme_reset_colours(self):
        self.write(
            {
                "theme_brand_color": DEFAULT_BRAND,
                "theme_primary_color": DEFAULT_PRIMARY,
                "theme_accent_color": DEFAULT_ACCENT,
            }
        )
        return {"type": "ir.actions.client", "tag": "reload"}
