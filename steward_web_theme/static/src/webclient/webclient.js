/** @odoo-module **/
// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { WebClient } from "@web/webclient/webclient";

import { StewardAppsSidebar } from "../sidebar/sidebar";

WebClient.components = { ...WebClient.components, StewardAppsSidebar };
