// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { registry } from "@web/core/registry";

registry.category("web_tour.tours").add("steward_web_theme_tour", {
    steps: () => [
        {
            content: "The bare address opens the home screen",
            trigger: ".st_home_menu .st_home_search input",
        },
        {
            content: "Search a menu from the home screen",
            trigger: ".st_home_search input",
            run: "edit Users",
        },
        {
            content: "Open the Users menu from the results",
            trigger: ".st_menu_result:contains(Users)",
            run: "click",
        },
        {
            content: "The home screen closes and the list opens",
            trigger: ".o_list_view:not(:has(.st_home_menu))",
        },
        {
            trigger: "body:not(:has(.st_home_menu))",
        },
        {
            content: "Reload the list with the refresh button",
            trigger: ".o_control_panel .st_refresh",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_data_row",
        },
        {
            content: "Group the list by company",
            trigger: ".o_searchview_dropdown_toggler",
            run: "click",
        },
        {
            trigger: ".o_add_custom_group_menu",
            run: "select company_id",
        },
        {
            content: "Groups start folded: expand them all",
            trigger: ".o_control_panel .st_expand_all",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_group_header + .o_data_row",
        },
        {
            content: "Collapse them all again",
            trigger: ".o_control_panel .st_collapse_all",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_group_header:not(:has(+ .o_data_row))",
        },
        {
            content: "The sidebar shows the current app",
            trigger: ".st_sidebar .st_sidebar_app.active",
        },
        {
            content: "Make the sidebar small",
            trigger: ".st_sidebar_large .st_sidebar_toggle",
            run: "click",
        },
        {
            trigger: ".st_sidebar_small",
        },
        {
            content: "Make it large again",
            trigger: ".st_sidebar_small .st_sidebar_toggle",
            run: "click",
        },
        {
            trigger: ".st_sidebar_large",
        },
        {
            content: "Open the home screen from the top bar",
            trigger: ".o_main_navbar .st_home_toggle",
            run: "click",
        },
        {
            trigger: ".st_home_menu .st_home_search input",
        },
        {
            content: "Close it again",
            trigger: ".st_home_menu .st_home_close",
            run: "click",
        },
        {
            trigger: "body:not(:has(.st_home_menu))",
        },
        {
            content: "Open a pop-up: the user's preferences",
            trigger: ".o_user_menu .dropdown-toggle",
            run: "click",
        },
        {
            trigger: ".dropdown-item[data-menu=preferences]",
            run: "click",
        },
        {
            content: "Enlarge the pop-up",
            trigger: ".modal .st_dialog_size",
            run: "click",
        },
        {
            trigger: ".modal-dialog.st_dialog_full",
        },
        {
            content: "Restore its size",
            trigger: ".modal .st_dialog_size",
            run: "click",
        },
        {
            trigger: ".modal-dialog:not(.st_dialog_full) .nav-link:contains(Screen)",
            run: "click",
        },
        {
            content: "The screen preferences are there",
            trigger: ".modal div[name=theme_sidebar]",
        },
    ],
});
