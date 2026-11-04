import { render } from "@solidjs/web";
import { MailApp } from "./App";
import "../shared.css";

const root = document.getElementById("app");
if (root) {
  render(() => <MailApp />, root);
}
