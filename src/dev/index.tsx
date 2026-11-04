import { render } from "@solidjs/web";
import { App } from "./App";

const root = document.getElementById("app");
if (root) {
  render(() => <App />, root);
}
