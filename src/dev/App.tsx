import { createRouter } from "@solidjs/router";
import { BASE } from "./base";
import { Layout } from "./Layout";
import { ChangelogPage } from "./pages/ChangelogPage";
import { ComponentsPage } from "./pages/ComponentsPage";
import { GettingStartedPage } from "./pages/GettingStartedPage";
import { SamplesPage } from "./pages/SamplesPage";
import { TopPage } from "./pages/TopPage";
import "../soluid-all.css";
import "./catalog.css";

const Router = createRouter({
  base: BASE,
  routes: [
    { path: "/", component: TopPage },
    { path: "/getting-started", component: GettingStartedPage },
    { path: "/components", component: ComponentsPage },
    { path: "/samples", component: SamplesPage },
    { path: "/changelog", component: ChangelogPage },
  ],
});

export function App() {
  return <Router>{(props) => <Layout>{props.children}</Layout>}</Router>;
}
