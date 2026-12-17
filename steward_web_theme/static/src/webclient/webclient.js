// Part of Steward ERP. See LICENSE file for full copyright and licensing details.
import { patch } from "@web/core/utils/patch";
import { WebClient } from "@web/webclient/webclient";

import { StewardAppsSidebar } from "../sidebar/sidebar";

patch(WebClient, {
    components: { ...WebClient.components, StewardAppsSidebar },
});
