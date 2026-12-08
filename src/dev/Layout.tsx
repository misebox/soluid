import { createEffect, createSignal, type ParentProps } from "solid-js";
import type { Density } from "../components/ui/soluid/core/types";
import { IconButton } from "../components/ui/soluid/IconButton";
import { SegmentedControl } from "../components/ui/soluid/SegmentedControl";
import { Spacer } from "../components/ui/soluid/Spacer";
import { href } from "./base";
import { save, saved } from "./saved";
import { type Lang, lang, setLang } from "./lang";
import { t } from "./locales";

const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);

const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const DENSITIES = ["normal", "dense"] as const satisfies readonly Density[];
const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const osTheme: Theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

export function Layout(props: ParentProps) {
  const [density, setDensity] = createSignal<Density>(saved("density", DENSITIES) ?? "normal");
  const [theme, setTheme] = createSignal<Theme>(saved("theme", THEMES) ?? osTheme);

  createEffect(
    () => ({ theme: theme(), density: density(), lang: lang() }),
    (page) => {
      document.documentElement.setAttribute("data-theme", page.theme);
      document.documentElement.setAttribute("data-density", page.density);
      document.documentElement.setAttribute("lang", page.lang);
    },
  );

  // Saved on change only, so a visitor who never picks a theme keeps following the OS.
  const pickTheme = (value: Theme) => {
    setTheme(value);
    save("theme", value);
  };
  const pickDensity = (value: Density) => {
    setDensity(value);
    save("density", value);
  };
  const pickLang = (value: Lang) => {
    setLang(value);
    save("lang", value);
  };

  return (
    <div class="site">
      {/* First tab stop: the components page puts 60+ sidebar links between
          the header and the content. */}
      <a href="#site-main" class="site-skip-link">
        {t(lang(), "ui.skipToContent")}
      </a>
      <header class="site-header">
        <a href={href("/")} class="site-logo">
          soluid
        </a>
        <nav class="site-nav" aria-label={t(lang(), "nav.primary")}>
          <a href={href("/getting-started")} class="site-nav-link">
            {t(lang(), "nav.gettingStarted")}
          </a>
          <a href={href("/components")} class="site-nav-link">
            {t(lang(), "nav.components")}
          </a>
          <a href={href("/samples")} class="site-nav-link">
            {t(lang(), "nav.samples")}
          </a>
          <a href={href("/changelog")} class="site-nav-link">
            {t(lang(), "nav.changelog")}
          </a>
        </nav>
        <Spacer />
        <div class="site-controls">
          {/* Two icon attempts at this were read as a menu and as a font-size
              control, so the options are spelled out instead. */}
          <SegmentedControl
            size="sm"
            label={t(lang(), "density.label")}
            value={density()}
            onChange={(value) => pickDensity(value as Density)}
            options={[
              { value: "normal", label: t(lang(), "density.normal") },
              { value: "dense", label: t(lang(), "density.dense") },
            ]}
          />
          <select
            class="lang-select"
            aria-label={t(lang(), "ui.language")}
            value={lang()}
            onChange={(e) => pickLang(e.currentTarget.value as Lang)}
          >
            <option value="en">EN</option>
            <option value="ja">JA</option>
          </select>
          <IconButton
            icon={theme() === "light" ? <SunIcon /> : <MoonIcon />}
            aria-label={t(lang(), theme() === "light" ? "ui.themeToDark" : "ui.themeToLight")}
            variant="ghost"
            size="sm"
            onClick={() => pickTheme(theme() === "light" ? "dark" : "light")}
          />
          <a
            href="https://github.com/misebox/soluid"
            target="_blank"
            rel="noopener noreferrer"
            class="github-link"
            aria-label="GitHub"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </a>
        </div>
      </header>
      <main id="site-main" class="site-main">
        {props.children}
      </main>
    </div>
  );
}
