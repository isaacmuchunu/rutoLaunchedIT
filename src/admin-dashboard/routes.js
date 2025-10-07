/**
 * Promise Tracker Admin Dashboard Routes
 * Customized for Promise Tracker admin functionality
 */

// Material Dashboard 2 React layouts
import AdminDashboard from "layouts/dashboard";
import Promises from "layouts/promises";
import Users from "layouts/users";
import Moderation from "layouts/moderation";
import Analytics from "layouts/analytics";
import Settings from "layouts/settings";

// @mui icons
import Icon from "@mui/material/Icon";

const routes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/admin",
    component: <AdminDashboard />,
  },
  {
    type: "collapse",
    name: "Promises",
    key: "promises",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/admin/promises",
    component: <Promises />,
  },
  {
    type: "collapse",
    name: "Users",
    key: "users",
    icon: <Icon fontSize="small">people</Icon>,
    route: "/admin/users",
    component: <Users />,
  },
  {
    type: "collapse",
    name: "Moderation",
    key: "moderation",
    icon: <Icon fontSize="small">security</Icon>,
    route: "/admin/moderation",
    component: <Moderation />,
  },
  {
    type: "collapse",
    name: "Analytics",
    key: "analytics",
    icon: <Icon fontSize="small">analytics</Icon>,
    route: "/admin/analytics",
    component: <Analytics />,
  },
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/admin/settings",
    component: <Settings />,
  },
];

export default routes;
