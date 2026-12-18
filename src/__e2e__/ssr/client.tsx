import { hydrate } from "@solidjs/web";
import "../../soluid-all.css";
import { HYDRATED } from "./demos";

for (const [name, Demo] of HYDRATED) {
  const root = document.getElementById(name);
  if (root) hydrate(() => <Demo />, root, { renderId: name });
}
document.body.dataset.hydrated = "";
