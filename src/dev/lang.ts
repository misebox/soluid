import { createSignal } from "solid-js";
import { saved } from "./saved";

export const LANGS = ["en", "ja"] as const;
export type Lang = (typeof LANGS)[number];

const browserLang: Lang = navigator.language.startsWith("ja") ? "ja" : "en";

export const [lang, setLang] = createSignal<Lang>(saved("lang", LANGS) ?? browserLang);
