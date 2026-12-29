# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import base64
import io

from PIL import Image

from odoo.exceptions import ValidationError
from odoo.tests import HttpCase, TransactionCase, new_test_user, tagged
from odoo.tools import config


def _png():
    buffer = io.BytesIO()
    Image.new("RGB", (32, 20), (40, 43, 144)).save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue())


@tagged("post_install", "-at_install")
class TestThemeSettings(TransactionCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.company = cls.env.company
        cls.user = new_test_user(cls.env, login="theme_user", groups="base.group_user")
        cls.portal = new_test_user(cls.env, login="theme_portal", groups="base.group_portal")

    def test_default_colours_are_the_steward_palette(self):
        company = self.env["res.company"].create({"name": "Second Campus Ltd"})
        self.assertEqual(
            (company.theme_brand_color, company.theme_primary_color, company.theme_accent_color),
            ("#282B90", "#156EC4", "#00A8E1"),
        )

    def test_colours_must_be_hex(self):
        for bad in ("red", "#12355", "12355B", "#282B90Z", "#GGGGGG"):
            with self.subTest(value=bad), self.assertRaises(ValidationError):
                self.company.theme_primary_color = bad
                self.company.flush_recordset()
        self.company.theme_primary_color = "#aa3300"
        self.company.flush_recordset()

    def test_empty_colour_falls_back_to_default(self):
        self.company.theme_accent_color = False
        info = self.company._theme_info()[self.company.id]
        self.assertEqual(info["accent"], "#00A8E1")

    def test_reset_colours(self):
        self.company.write({"theme_brand_color": "#6B1E2E", "theme_primary_color": "#B5651D"})
        action = self.company.action_theme_reset_colours()
        self.assertEqual(action["tag"], "reload")
        self.assertEqual(self.company.theme_brand_color, "#282B90")
        self.assertEqual(self.company.theme_primary_color, "#156EC4")

    def test_settings_write_the_current_company(self):
        settings = self.env["res.config.settings"].create(
            {"theme_brand_color": "#224466", "theme_home_background": _png()}
        )
        settings.execute()
        self.assertEqual(self.company.theme_brand_color, "#224466")
        self.assertTrue(self.company.theme_home_background)
        self.assertTrue(self.company._theme_info()[self.company.id]["background"])

    def test_session_info_carries_colours_of_allowed_companies(self):
        other = self.env["res.company"].create({"name": "Other Campus Ltd", "theme_brand_color": "#334455"})
        self.user.write({"company_ids": [(4, other.id)]})
        companies = self.env["ir.http"].with_user(self.user)._steward_theme_info()["companies"]
        self.assertEqual(set(companies), {self.company.id, other.id})
        self.assertEqual(companies[other.id]["brand"], "#334455")
        self.assertFalse(companies[other.id]["background"])

    def test_session_info_for_portal_users_has_no_theme(self):
        self.assertIsNone(self.env["ir.http"].with_user(self.portal)._steward_theme_info())

    def test_user_preferences_defaults(self):
        self.assertEqual(
            (self.user.theme_sidebar, self.user.theme_dialog),
            ("large", "normal"),
        )

    def test_user_can_set_own_preferences_and_web_client_sees_them(self):
        me = self.user.with_user(self.user)
        me.write({"theme_sidebar": "small", "theme_dialog": "full"})
        settings = self.env["res.users.settings"]._find_or_create_for_user(self.user)
        self.assertEqual((settings.theme_sidebar, settings.theme_dialog), ("small", "full"))
        # What the web client receives at start-up, in the session.
        info = self.env["ir.http"].with_user(self.user)._steward_theme_info()["settings"]
        self.assertEqual(info, {"sidebar": "small", "dialog": "full"})
        self.user.invalidate_recordset()
        self.assertEqual(self.user.theme_sidebar, "small")

    def test_web_client_setting_call_updates_user_fields(self):
        self.assertTrue(self.user.with_user(self.user).steward_theme_set("sidebar", "hidden"))
        self.user.invalidate_recordset()
        self.assertEqual(self.user.theme_sidebar, "hidden")
        # Only known settings and values are accepted.
        self.assertFalse(self.user.with_user(self.user).steward_theme_set("sidebar", "huge"))
        self.assertFalse(self.user.with_user(self.user).steward_theme_set("login", "admin"))

    def test_preferences_save_reloads_the_page(self):
        action = self.user.with_user(self.user).preference_save()
        self.assertEqual(action, {"type": "ir.actions.client", "tag": "reload"})

    def test_preferences_form_shows_screen_page(self):
        arch = (
            self.env["res.users"]
            .with_user(self.user)
            .get_view(self.env.ref("base.view_users_form_simple_modif").id)["arch"]
        )
        for fname in ("theme_sidebar", "theme_dialog"):
            self.assertIn(f'name="{fname}"', arch)


@tagged("post_install", "-at_install")
class TestThemeTour(HttpCase):
    @classmethod
    def start_browser(cls):
        super().start_browser()
        # Odoo 16's test browser clears storage with the origin "127.0.0.1", which
        # Chrome 158 and later reject ("not a valid URL") after the tour has run.
        # Give that one call a proper origin; everything else is unchanged.
        browser = cls.browser
        if browser is None or getattr(browser, "_steward_origin_fix", False):
            return
        request = browser._websocket_request

        def websocket_request(method, *, params=None, **kw):
            origin = (params or {}).get("origin")
            if method == "Storage.clearDataForOrigin" and origin and "://" not in origin:
                params = dict(params, origin=f"http://{origin}:{config['http_port']}")
            return request(method, params=params, **kw)

        browser._websocket_request = websocket_request
        browser._steward_origin_fix = True

    def test_theme_tour(self):
        self.start_tour("/web", "steward_web_theme_tour", login="admin")
