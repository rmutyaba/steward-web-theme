/** @odoo-module **/
// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import tour from "web_tour.tour";

// Check-only steps carry an empty run: Odoo 16 clicks a step's trigger otherwise.
tour.register("steward_web_theme_tour", {
    test: true,
    url: "/web",
}, [
        {
            content: "The bare address opens the home screen",
            trigger: ".st_home_menu .st_home_search input",
            run: () => {},
        },
        {
            content: "Search a menu from the home screen",
            trigger: ".st_home_search input",
            run: "text Users",
        },
        {
            content: "Open the Users menu from the results",
            trigger: ".st_menu_result:contains(Users)",
            run: "click",
        },
        {
            content: "The home screen closes and the list opens",
            trigger: ".o_list_view:not(:has(.st_home_menu))",
            run: () => {},
        },
        {
            trigger: "body:not(:has(.st_home_menu))",
            run: () => {},
        },
        {
            content: "Reload the list with the refresh button",
            trigger: ".o_control_panel .st_refresh",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_data_row",
            run: () => {},
        },
        {
            content: "Group the list by company",
            trigger: ".o_group_by_menu .dropdown-toggle",
            run: "click",
        },
        {
            trigger: ".o_add_custom_group_menu .dropdown-toggle",
            // Odoo 16 opens this sub-menu on hover.
            run: function () {
                document
                    .querySelector(".o_add_custom_group_menu .dropdown-toggle")
                    .dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
            },
        },
        {
            trigger: ".o_add_custom_group_menu select",
            run: function () {
                const select = document.querySelector(".o_add_custom_group_menu select");
                select.value = "company_id";
                select.dispatchEvent(new Event("change", { bubbles: true }));
            },
        },
        {
            trigger: ".o_add_custom_group_menu .btn-primary",
            run: "click",
        },
        {
            content: "Groups start folded: expand them all",
            trigger: ".o_control_panel .st_expand_all",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_group_header + .o_data_row",
            run: () => {},
        },
        {
            content: "Collapse them all again",
            trigger: ".o_control_panel .st_collapse_all",
            run: "click",
        },
        {
            trigger: ".o_list_view .o_group_header:not(:has(+ .o_data_row))",
            run: () => {},
        },
        {
            content: "The sidebar shows the current app",
            trigger: ".st_sidebar .st_sidebar_app.active",
            run: () => {},
        },
        {
            content: "Make the sidebar small",
            trigger: ".st_sidebar_large .st_sidebar_toggle",
            run: "click",
        },
        {
            trigger: ".st_sidebar_small",
            run: () => {},
        },
        {
            content: "Make it large again",
            trigger: ".st_sidebar_small .st_sidebar_toggle",
            run: "click",
        },
        {
            trigger: ".st_sidebar_large",
            run: () => {},
        },
        {
            content: "Open the home screen from the top bar",
            trigger: ".o_main_navbar .st_home_toggle",
            run: "click",
        },
        {
            trigger: ".st_home_menu .st_home_search input",
            run: () => {},
        },
        {
            content: "Close it again",
            trigger: ".st_home_menu .st_home_close",
            run: "click",
        },
        {
            trigger: "body:not(:has(.st_home_menu))",
            run: () => {},
        },
        {
            content: "Open a pop-up: the user's preferences",
            trigger: ".o_user_menu .dropdown-toggle",
            run: "click",
        },
        {
            trigger: ".dropdown-item:contains(Preferences)",
            run: "click",
        },
        {
            content: "Enlarge the pop-up",
            trigger: ".st_dialog_size",
            run: "click",
        },
        {
            trigger: ".modal-dialog.st_dialog_full",
            run: () => {},
        },
        {
            content: "Restore its size",
            trigger: ".st_dialog_size",
            run: "click",
        },
        {
            trigger: ".modal-dialog:not(.st_dialog_full) .nav-link:contains(Screen)",
            run: "click",
        },
        {
            content: "The screen preferences are there",
            trigger: "div[name=theme_sidebar]",
            run: () => {},
        },
        {
            content: "Close the pop-up without saving",
            trigger: "button[name=preference_cancel]",
            run: "click",
        },
        {
            trigger: "body:not(:has(.modal))",
            run: () => {},
        },
    ]);
