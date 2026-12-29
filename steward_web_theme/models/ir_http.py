# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
from odoo import models


class IrHttp(models.AbstractModel):
    _inherit = "ir.http"

    def session_info(self):
        info = super().session_info()
        theme = self._steward_theme_info()
        if theme:
            info["steward_theme"] = theme
        return info

    def _steward_theme_info(self):
        """Colours of every company the user may switch to (internal users only)."""
        user = self.env.user
        if not user._is_internal():
            return None
        settings = user.sudo().res_users_settings_id
        return {
            "companies": user.sudo().company_ids._theme_info(),
            "settings": {
                "sidebar": settings.theme_sidebar or "large",
                "dialog": settings.theme_dialog or "normal",
            },
        }
