import { el } from "../utils/dom.js";
import { topbar } from "./topbar.js";
import { bottomNav } from "./bottom-nav.js";
import { sidebar } from "./sidebar.js";

export function appShell({ outlet }) {
  return el(
    "div",
    { class: "app", id: "app" },
    sidebar(),
    topbar(),
    el("main", { class: "main", id: "outlet", tabindex: "-1" }, outlet),
    bottomNav()
  );
}
