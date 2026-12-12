# Type Audit

Type Audit is a Chrome extension for auditing typography on the current page. Opening the toolbar popup automatically groups visible CSS text by the first family in its font stack. Each group shows the full stack, page samples, usage counts, and style variants. Filter by family, copy one style or all matching styles as CSS, or rescan after changing the page.

## Install in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Open a website, then select **Type Audit** from Chrome's Extensions menu. Pin it for one-click audits.

## Audit selected text

Highlight text on the website and open Type Audit. **Selection** shows the styles used in the highlight, with samples clipped to the selected words. If the highlight crosses several styled elements, their styles appear separately. Open **Whole page** to see the full audit. With no highlight, the popup opens in **Whole page**. If you already loaded an earlier version, click **Reload** on the extension's card at `chrome://extensions`.

The scan runs locally when opened or rescanned. It covers regular page text, accessible frames, open shadow roots, and supported generated text. A use represents a text-bearing element or pseudo-element. Font names come from computed CSS, so the browser may render some glyphs using a fallback. Samples use fonts available to the popup, which may differ from a site's private web fonts. Text drawn in images or canvas, closed shadow roots, and inaccessible frames are outside the scan.
