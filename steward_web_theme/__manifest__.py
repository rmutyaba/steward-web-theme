# Part of Steward ERP. See LICENSE file for full copyright and licensing details.
{
    "name": "Steward Theme",
    "version": "18.0.1.1.0",
    "summary": "Steward back-end theme: app home screen, apps sidebar, tenant colours and work-area preferences",
    "description": """
The Steward back-end theme, shared by Steward ERP and Steward People.

* Full-screen app home screen with search across apps and menus, and an optional background picture
* Apps sidebar on the left, large, small or hidden per user
* Tenant colours per company (brand, buttons and links, highlight), applied without rebuilding assets
* Chatter beside or below the form, per user
* Dialogs can be enlarged to full screen, or always open full screen per user
* Refresh button and expand or collapse all groups in list and kanban views
* Phone friendly
* Extension points for other modules: home screen panels and extra search results
""",
    "category": "Steward ERP",
    "author": "RBM Enterprise Solutions Ltd.",
    "website": "https://stewarderp.com",
    "license": "LGPL-3",
    "depends": ["web", "base_setup", "mail"],
    "excludes": ["web_enterprise"],
    "data": [
        "views/res_config_settings_views.xml",
        "views/res_users_views.xml",
    ],
    "assets": {
        "web._assets_primary_variables": [
            ("prepend", "steward_web_theme/static/src/scss/primary_variables.scss"),
        ],
        "web.assets_backend": [
            "steward_web_theme/static/src/scss/theme.scss",
            "steward_web_theme/static/src/core/**/*",
            "steward_web_theme/static/src/home_menu/**/*",
            "steward_web_theme/static/src/navbar/**/*",
            "steward_web_theme/static/src/sidebar/**/*",
            "steward_web_theme/static/src/webclient/**/*",
            "steward_web_theme/static/src/chatter/**/*",
            "steward_web_theme/static/src/dialog/**/*",
            "steward_web_theme/static/src/control_panel/**/*",
        ],
        "web.assets_tests": [
            "steward_web_theme/static/tests/tours/**/*",
        ],
    },
    "installable": True,
    "auto_install": False,
}
