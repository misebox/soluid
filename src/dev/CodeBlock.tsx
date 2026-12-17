import { createSignal } from "solid-js";
import { VisuallyHidden } from "../components/ui/soluid/VisuallyHidden";
import { lang } from "./lang";
import { t } from "./locales";

/** A code sample with a button that copies it. */
export function CodeBlock(props: { children: string }) {
  const [copied, setCopied] = createSignal(false);

  async function copy() {
    await navigator.clipboard.writeText(props.children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div class="code-wrapper">
      {/* Focusable so the arrow keys can scroll a long line. */}
      <pre class="code-block" tabindex={0}>
        <code>{props.children}</code>
      </pre>
      <button type="button" class="copy-btn" onClick={copy}>
        {t(lang(), copied() ? "ui.copied" : "ui.copy")}
      </button>
      {/* A changed button label is not announced; a status region is. */}
      <VisuallyHidden role="status">{copied() ? t(lang(), "ui.copied") : ""}</VisuallyHidden>
    </div>
  );
}
