# Bonfire — standalone developer handbook

**Self-contained:** This file is meant to be copied or exported alone. You do **not** need any other repository files to implement the Bonfire mobile web patterns, tokens, nav bar, menus, buttons, sheets, or the icon sprite below.

**Optional Figma reference:** [Bonfire Design System 1.0](https://www.figma.com/design/eUJmwc3mNhom7WPuvpqKIW/Bonfire-Design-System-1.0?node-id=1-5)

**Font (Google Fonts):** `Figtree` weights 400 + 600; optional `Inter` 400 for Body/Tiny per DS.

---

## 1. Bonfire Colors (light & dark)

| Name | Light | Dark | Notes |
|------|-------|------|--------|
| Text Primary | `#1C1917` | `#FAFAFA` | |
| Text Secondary | `#6E6B68` | `#BAB8B6` | |
| Icon Black | `#1C1917` | `#FAFAFA` | |
| Icon Primary | `#1C1917` | `#928F8C` | |
| Icon Secondary | `#B5B2B0` | `#6E6B68` | |
| Always White | `#FFFFFF` | `#FFFFFF` | |
| Always Black | `#000000` | `#000000` | |
| BG Base | `#F8F7F6` | `#1C1917` | |
| BG Green | `#EAF7DD` | `#1C1917` | |
| BG Light | `#FAFAF9` | `#23211F` | |
| Surface | `#FFFFFF` | `#302D2C` | |
| Lightest Gray | `#EFEDEB` | `#3E3B38` | |
| Light Gray | `#E9E5E2` | `#272421` | |
| Medium Gray | `#CECCCA` | `#3E3B38` | |
| Cypress Dark | `#024644` | `#04817E` | |
| Cypress | `#027471` | `#04817E` | |
| Cypress \| 50% | `#07B4AF` @ 50% | `#07BFBA` @ 50% | |
| Cypress \| 20% | `#07B4AF` @ 20% | `#07BFBA` @ 20% | |
| Cypress \| 13% | `#07B4AF` @ 13% | `#07BFBA` @ 13% | |
| Ocean | `#5192ED` | `#5192ED` | |
| Ocean \| 50/20% | same base @ α | same | |
| Terracotta | `#FF5F45` | `#FF5F45` | |
| Terracotta \| 50/20/13% | `@` α | same | |
| Indigo | `#A37DFF` | `#A37DFF` | |
| Indigo \| 50/20/13% | `@` α | same | |
| Indigo Dark | `#2B2289` | `#9B9BF8` | |
| Magenta | `#D52F8D` | `#D82C88` | |
| Yellow | `#F7CB14` | `#F7CB14` | |

Opacity tokens: use `color-mix(in srgb, <hex> <percent>, transparent)` or 8-digit hex.

---

## 2. CSS custom properties (light app shell)

Paste into `:root` (maps Figma names to implementation; aligns with the shipped prototype).

```css
:root {
  /* Semantic aliases used across UI */
  --text-primary: #1c1917;
  --text-secondary: #6e6b68;
  --icon-primary: #1c1917;
  --icon-secondary: #b5b2b0;
  --always-white: #ffffff;
  --bg-light: #fafaf9;
  --surface: #ffffff;
  --bg-base: #f8f7f6;
  --preview-chrome-bg: #d4cec7;
  --light-gray: #e9e5e2;
  --medium-gray: #ceccca;
  --cypress: #027471;
  --cypress-dark: #024644;
  --indigo: #a37dff;
  --radius-ui: 16px;
  --radius-ui-sm: 12px;
  --shadow-card: 0 1px 5px 0 rgba(0, 0, 0, 0.1);
  --tabbar-float-gap: 12px;
  --tabbar-side-inset: 8px;
  --tabbar-bottom-lift: 12px;
  --tabbar-bottom-drop: 0px;
  --tabbar-pill-estimate: 77px;
  --tabbar-stack: calc(
    var(--tabbar-float-gap) + var(--tabbar-bottom-lift) + var(--tabbar-pill-estimate) + var(--tabbar-float-gap) +
      env(safe-area-inset-bottom, 0px) - var(--tabbar-bottom-drop)
  );
  --app-status-bar-min: 42px;
  --app-header-y: max(var(--app-status-bar-min), env(safe-area-inset-top, 0px));
  --app-header-pad-top: var(--app-header-y);

  /* DS token mirror */
  --ds-text-primary: #1c1917;
  --ds-text-secondary: #6e6b68;
  --ds-icon-primary: #1c1917;
  --ds-icon-black: #1c1917;
  --ds-icon-secondary: #b5b2b0;
  --ds-surface: #ffffff;
  --ds-always-white: #ffffff;
  --ds-bg-base: #f8f7f6;
  --ds-light-gray: #e9e5e2;
  --ds-lightest-gray: #efedeb;
  --ds-medium-gray: #ceccca;
  --ds-cypress: #027471;
  --ds-cypress-dark: #024644;
  --ds-cypress-13: #07b4af21;
  --ds-cypress-20: #07b4af33;
  --ds-cypress-50: #07b4af80;
  --ds-indigo-stroke: #6154f2;
  --ds-indigo-dark: #2b2289;
  --ds-indigo-20: #6154f233;
  --ds-ocean: #5192ed;
  --ds-ocean-20: #5192ed33;
  --ds-bonfire-solid: #ff5f45;
  --ds-ios-black: #000000;
  --ds-dark: #141b34;
  --ds-border-primary: #d5d7da;
  --ds-space-xxs: 2px;
  --ds-space-xs: 4px;
  --ds-space-sm: 6px;
  --ds-space-md: 8px;
  --ds-space-lg: 12px;
  --ds-space-xl: 16px;
  --bf-menu-hairline-inset: 16px;
  --ds-radius-md: 8px;
  --ds-mastercard-orange: #ff5f00;
  --ds-mastercard-red: #eb001b;
  --ds-mastercard-yellow: #f79e1b;
  --ds-font-sans: "Figtree", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --ds-font-tiny: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Header */
  --bf-header-pad-x: 16px;
  --bf-header-pad-y-main: 10px;
  --bf-header-stack-gap: 12px;
  --bf-header-icon: 30px;
  --bf-header-icon-radius: 10px;
  --bf-header-gap-actions: 10px;
  --bf-header-gap-back-title: 15px;
  --bf-header-title-main-size: 23px;
  --bf-header-title-main-weight: 600;
  --bf-header-title-main-lh: 1.1;
  --bf-header-title-sheet-size: 19px;
  --bf-header-title-sheet-weight: 600;
  --bf-header-title-sheet-lh: 1.1;
  --bf-header-back-chevron-shift: 3px;
  --bf-header-back-chevron-alt-shift: 1px;

  /* Sheets */
  --bf-sheet-ease: cubic-bezier(0.32, 0.72, 0, 1);
  --bf-sheet-duration: 0.45s;
  --bf-sheet-backdrop-duration: 0.38s;
  --bf-sheet-backdrop-bg: rgba(28, 25, 23, 0.45);
  --bf-sheet-z-layer: 120;
  --bf-sheet-radius-top: 24px;
}

html, body {
  margin: 0;
  font-family: var(--ds-font-sans);
  font-weight: 400;
  color: var(--text-primary);
  background: var(--preview-chrome-bg);
}

* { box-sizing: border-box; }
```

---

## 3. Typography (Figma text styles)

| Style | Font | Weight | Size / line |
|-------|------|--------|-------------|
| Heading/Md | Figtree | 700 | 22px / 1.1 |
| Heading/Sm | Figtree | 600 | 18px / 1.1 |
| Body/Lg Semibold | Figtree | 600 | 16px / 20px |
| Body/Lg Medium | Figtree | 500 | 16px / 20px |
| Body/Lg Regular | Figtree | 400 | 16px / 20px |
| Body/Md Semibold | Figtree | 600 | 14px / 18px |
| Body/Md Regular | Figtree | 400 | 14px / 18px |
| Body/Sm | Figtree | 400–600 | 13px / 16px |
| Body/Tiny | Figtree / Inter | per DS | 12–11px |

**Primary button label (Figma):** Body/Lg Semibold — 16px, line-height 20, letter-spacing 0, white on `#024644`.

**Utility classes:**

```css
.ds-heading-md { font-family: var(--ds-font-sans); font-weight: 600; font-size: 23px; line-height: 1.1; letter-spacing: 0; color: var(--ds-text-primary); }
.ds-heading-sm { font-family: var(--ds-font-sans); font-weight: 600; font-size: 18px; line-height: 1.1; letter-spacing: 0; color: var(--ds-text-primary); }
.ds-body-lg-semibold { font-family: var(--ds-font-sans); font-weight: 600; font-size: 17px; line-height: 21px; letter-spacing: 0; }
.ds-body-md-regular { font-family: var(--ds-font-sans); font-weight: 400; font-size: 15px; line-height: 20px; letter-spacing: 0; }
.ds-body-sm-regular { font-family: var(--ds-font-sans); font-weight: 400; font-size: 14px; line-height: 18px; letter-spacing: 0; }
.ds-body-tiny-regular { font-family: var(--ds-font-tiny); font-weight: 400; font-size: 12px; line-height: 15px; letter-spacing: 0; color: var(--ds-text-secondary); }
```

---

## 4. Primary button (filled)

Figma large primary: **343×44** (fluid width ok), **16px** semibold label, **padding 12px 24px**, **radius 16px**, background **`#024644`**, text **`#FFFFFF`**.

```css
.bf-btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  padding: 12px 24px;
  border: none;
  border-radius: var(--radius-ui);
  background: var(--cypress-dark);
  color: var(--always-white);
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
  text-decoration: none;
}
.bf-btn-primary:hover { filter: brightness(1.05); }
.bf-btn-primary:focus-visible { outline: 2px solid var(--cypress); outline-offset: 2px; }
```

---

## 5. Secondary / outline button

```css
.bf-btn-secondary {
  -webkit-tap-highlight-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 24px;
  border: 2px solid var(--cypress-dark);
  border-radius: var(--radius-ui);
  background: transparent;
  color: var(--cypress-dark);
  font-family: inherit;
  font-size: 17px;
  font-weight: 600;
  line-height: 20px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}
.bf-btn-secondary:hover,
.bf-btn-secondary:active {
  background: var(--cypress-dark);
  color: var(--always-white);
}
.bf-btn-secondary:focus-visible {
  outline: 2px solid var(--cypress);
  outline-offset: 2px;
}
```

---

## 6. App header pattern

**Layout:** grid `30px 1fr 30px` (or back + title + actions). Title uses **23px** semibold, **line-height 1.1**. Icon buttons **30×30**, **radius 10px**, inner glyph **24×24** (chevron **20×20**).

```css
.bf-header-title-main {
  font-size: var(--bf-header-title-main-size);
  line-height: var(--bf-header-title-main-lh);
  font-weight: var(--bf-header-title-main-weight);
  letter-spacing: 0;
}
.bf-header-btn {
  -webkit-tap-highlight-color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--bf-header-icon);
  height: var(--bf-header-icon);
  padding: 0;
  border: none;
  border-radius: var(--bf-header-icon-radius);
  background: transparent;
  color: var(--icon-primary);
  cursor: pointer;
  text-decoration: none;
  box-sizing: border-box;
  flex-shrink: 0;
}
.bf-header-btn:hover { background: rgba(28, 25, 23, 0.06); }
.bf-header-btn:focus-visible { outline: 2px solid var(--cypress); outline-offset: 2px; }
.bf-header-btn svg { display: block; width: 24px; height: 24px; }
.bf-header-btn--chevron svg { width: 20px; height: 20px; }
```

**Sticky frosted header** (scrolls under content):

```css
.nf-header {
  position: sticky;
  top: 0;
  z-index: 10;
  margin-bottom: var(--bf-header-stack-gap);
  -webkit-backdrop-filter: blur(18px) saturate(1.2);
  backdrop-filter: blur(18px) saturate(1.2);
  background: color-mix(in srgb, var(--bg-base) 86%, transparent);
}
@media (prefers-reduced-transparency: reduce) {
  .nf-header {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: var(--bg-base);
  }
}
```

---

## 7. Main tab bar (floating pill)

**Behavior:** `position: fixed`, bottom aligned, `max-width: 375px`, centered with `left: 50%; transform: translate3d(-50%,0,0)`, `z-index: 100`. Pill uses **backdrop blur**, **fully rounded** (`border-radius: 999px`), five **equal-width** columns. **Active** tab: **cypress** color on icon + **12px** label semibold. Default tab: **text-primary**. Icon artboard **~25×25** in a **28px**-tall row; label **12px** medium, tight line-height.

**Scroll hide (optional):** add class `bf-tabbar-scroll-hidden` on `<html>` to slide tab bar down (`translate3d(-50%, calc(100% + 20px), 0)`).

```css
.tabbar {
  position: fixed;
  left: 50%;
  transform: translate3d(-50%, 0, 0);
  bottom: 0;
  z-index: 100;
  width: 100%;
  max-width: 375px;
  padding: 0 var(--tabbar-side-inset)
    calc(var(--tabbar-float-gap) + var(--tabbar-bottom-lift) + env(safe-area-inset-bottom, 0px) - var(--tabbar-bottom-drop));
  display: flex;
  justify-content: center;
  background: transparent;
  pointer-events: none;
}
.tabbar .tabbar-pill { pointer-events: auto; }

.tabbar-pill {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 5px;
  width: 100%;
  padding: 10px 12px 7px;
  border-radius: 999px;
  box-sizing: border-box;
  -webkit-backdrop-filter: blur(18px) saturate(1.2);
  backdrop-filter: blur(18px) saturate(1.2);
  background: color-mix(in srgb, var(--bg-base) 94%, transparent);
  border: 1px solid color-mix(in srgb, var(--light-gray) 70%, transparent);
  box-shadow:
    0 6px 24px rgba(28, 25, 23, 0.08),
    0 1px 8px rgba(28, 25, 23, 0.05);
}
.tabbar-pill > a { flex: 1 1 0; min-width: 0; position: relative; z-index: 1; }

.tab {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  text-decoration: none;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: 0;
  border-radius: 14px;
}
.tab-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 51px;
  height: 28px;
  margin: 0 auto;
  border-radius: 999px;
  color: inherit;
}
.tab .tab-icon-wrap svg { width: 25px; height: 25px; overflow: visible; color: inherit; }
.tab small {
  font-size: 12px;
  font-weight: 500;
  line-height: 1.12;
  letter-spacing: -0.03em;
  margin-top: -7px;
  text-align: center;
  min-height: 2.2em;
}
.tab.active { color: var(--cypress); }
.tab.active small { font-weight: 600; color: var(--cypress); }
.tab:focus-visible { outline: 2px solid var(--cypress); outline-offset: 2px; }

/* Stroke icons: 1.5px, round caps — fallback when paths lack attributes */
.tab .tab-icon-wrap svg path:not(.bf-icon-fill),
.tab .tab-icon-wrap svg circle:not(.bf-icon-fill) {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
```

**HTML example**

```html
<footer class="tabbar">
  <nav class="tabbar-pill" aria-label="Main navigation">
    <a href="/newsfeed" class="tab active" aria-current="page">
      <span class="tab-icon-wrap" aria-hidden="true">
        <svg viewBox="0 0 24 24"><use href="#icon-newsfeed"></use></svg>
      </span>
      <small>Newsfeed</small>
    </a>
    <a href="/recos" class="tab">
      <span class="tab-icon-wrap" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-recos"></use></svg></span>
      <small>Recos</small>
    </a>
    <a href="/community" class="tab">
      <span class="tab-icon-wrap" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-community"></use></svg></span>
      <small>Community</small>
    </a>
    <a href="/ask-ai" class="tab">
      <span class="tab-icon-wrap" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-ask-ai"></use></svg></span>
      <small>Ask AI</small>
    </a>
    <a href="/profile" class="tab">
      <span class="tab-icon-wrap" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-profile"></use></svg></span>
      <small>Profile</small>
    </a>
  </nav>
</footer>
```

Add the **sprite** once per page (see §10). Screen content should use **`padding-bottom: var(--tabbar-stack)`** so the last row clears the pill.

---

## 8. Community hub menu rows

White card, **16px** horizontal padding, **48px** min row height, **1px** hairline `#E9E5E2` between rows. **24×24** leading icon in **cypress-dark**. Label **15px** semibold. Trailing chevron **20×20**.

```css
.menu {
  margin-top: 16px;
  background: var(--surface);
  border-radius: var(--radius-ui);
  overflow: hidden;
  padding: 0 16px;
  box-shadow: var(--shadow-card);
}
.menu-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-decoration: none;
  color: var(--text-primary);
  min-height: 48px;
  padding: 12px 0;
  position: relative;
}
.menu-row:not(:last-child) { border-bottom: 1px solid var(--light-gray); }
.left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
.icon { width: 24px; height: 24px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; color: var(--cypress-dark); }
.label { font-size: 15px; line-height: 20px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chevron { width: 20px; height: 20px; flex-shrink: 0; color: var(--text-primary); }
.badge {
  margin-left: 4px;
  min-width: 23px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--cypress);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
```

**HTML example**

```html
<nav class="menu" aria-label="Community navigation">
  <a href="/messages" class="menu-row">
    <span class="left">
      <span class="icon"><svg viewBox="0 0 24 24"><use href="#icon-messages"></use></svg></span>
      <span class="label">Messages</span>
      <span class="badge">2</span>
    </span>
    <span class="chevron" aria-hidden="true"><svg viewBox="0 0 20 20"><use href="#icon-chevron-right"></use></svg></span>
  </a>
</nav>
```

---

## 9. Bottom / top sheets (Silk-like motion)

```css
.bf-sheet-layer {
  position: absolute;
  inset: 0;
  z-index: var(--bf-sheet-z-layer);
  pointer-events: none;
  overflow: hidden;
}
.bf-sheet-layer.is-active { pointer-events: auto; }
.bf-sheet-backdrop {
  position: absolute;
  inset: 0;
  background: var(--bf-sheet-backdrop-bg);
  opacity: 0;
  transition: opacity var(--bf-sheet-backdrop-duration) var(--bf-sheet-ease);
}
.bf-sheet-layer.is-active > .bf-sheet-backdrop { opacity: 1; }
.bf-sheet--bottom {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  max-height: min(88vh, 640px);
  border-radius: var(--bf-sheet-radius-top) var(--bf-sheet-radius-top) 0 0;
  transform: translate3d(0, 100%, 0);
  transition: transform var(--bf-sheet-duration) var(--bf-sheet-ease);
  will-change: transform;
}
.bf-sheet-layer.is-active .bf-sheet--bottom.is-open { transform: translate3d(0, 0, 0); }
.bf-sheet--bottom.bf-sheet--dragging { transition: none !important; }
.bf-sheet--top-lock {
  position: absolute;
  left: 0; right: 0; top: 0; bottom: 0;
  border-radius: 0 0 var(--bf-sheet-radius-top) var(--bf-sheet-radius-top);
  transform: translate3d(0, -100%, 0);
  transition: transform var(--bf-sheet-duration) var(--bf-sheet-ease);
  will-change: transform;
}
.bf-sheet-layer.is-active .bf-sheet--top-lock.is-open { transform: translate3d(0, 0, 0); }
@media (prefers-reduced-motion: reduce) {
  .bf-sheet-backdrop, .bf-sheet--bottom, .bf-sheet--top-lock { transition-duration: 0.01ms !important; }
}
```

Dismissible bottom sheet: drag down on handle/header, backdrop tap, **Escape**; lock scroll behind; `role="dialog"` `aria-modal="true"`. **Do not** drag-dismiss top-lock panels.

---

## 10. SVG icon sprite (canonical set)

**Usage:** include once in HTML (hidden), then `<svg viewBox="0 0 24 24"><use href="#icon-newsfeed"></use></svg>`. Stroke icons use **1.5px** at native **24×24** (or **20×20** where noted). Prefer `currentColor` for fills/strokes.

**Symbol IDs in this bundle:**  
`icon-community`, `icon-newsfeed`, `icon-recos`, `icon-ask-ai`, `icon-ask-ai-brand`, `icon-profile`, `icon-messages`, `icon-directory`, `icon-events`, `icon-amenities`, `icon-approval`, `icon-filehub`, `icon-dues`, `icon-violations`, `icon-finances`, `icon-community-info`, `icon-notifications`, `icon-swimmer`, `icon-trash-bin`, `icon-nav-newsfeed`, `icon-nav-communities`, `icon-nav-recos`, `icon-nav-ask-ai`, `icon-nav-profile`, `icon-bonfire`.

**Scope:** Covers **main tabs**, **Community hub** list rows, **amenities** (swimmer), **trash**, and the **Ask AI** brand artwork. Figma’s Icons canvas has additional glyphs (payments, dense 16px utilities, profile-row icons, etc.); export from Figma if you need those—paths are not duplicated here.

**Embed once per page** (merge §10.1 + §10.2 symbols into one root):

```html
<svg width="0" height="0" style="position: absolute" aria-hidden="true">
  <!-- paste all <symbol>…</symbol> from §10.1 and §10.2 here -->
</svg>
```

### 10.1 Core sprite (`bonfire-icons-sprite.svg`)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="display:none" aria-hidden="true" id="bonfire-icons-sprite">
<symbol id="icon-community" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M15.5472 4.98329C17.3665 5.79626 18.8517 7.20887 19.7548 8.98515C20.6579 10.7614 20.9241 12.7938 20.5091 14.7428C20.094 16.6917 19.0227 18.4393 17.4742 19.6934C15.9257 20.9476 13.9938 21.6324 12.0011 21.6335C10.2966 21.6335 8.62974 21.1328 7.2073 20.1938C5.78486 19.2547 4.66953 17.9185 3.99977 16.3512C3.33 14.7838 3.13529 13.0543 3.43981 11.3772C3.74432 9.70021 4.53466 8.14952 5.7127 6.91769C6.5245 8.05127 7.59569 8.97419 8.83686 9.60941C8.8586 8.2157 9.18759 6.84394 9.80036 5.59197C10.4131 4.34 11.2946 3.23865 12.3819 2.36646C13.2117 3.47942 14.2969 4.37655 15.5461 4.98223L15.5472 4.98329Z" />
  <path d="M12.001 18.4694C13.0045 18.469 13.9703 18.0872 14.7028 17.4014C15.4354 16.7156 15.8798 15.7769 15.9462 14.7757C16.0126 13.7744 15.6959 12.7853 15.0603 12.0088C14.4247 11.2323 13.5178 10.7264 12.5231 10.5935C11.4342 11.5679 10.7166 12.8897 10.4927 14.3337C9.68023 14.1349 8.91544 13.7764 8.24295 13.2789C8.04767 13.873 7.99604 14.505 8.09231 15.1229C8.18858 15.7408 8.43 16.3271 8.79675 16.8337C9.16351 17.3402 9.64515 17.7526 10.2022 18.0369C10.7592 18.3212 11.3756 18.4694 12.001 18.4694Z" />
</symbol>
<symbol id="icon-newsfeed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16.1356 19.8289L13.9353 20.4114C11.8986 20.9506 10.8803 21.2202 10.0825 20.7786C9.28458 20.3371 9.01874 19.3568 8.48706 17.3963L7.17121 12.5443C6.63953 10.5837 6.37369 9.60348 6.84122 8.82693C7.30875 8.05037 8.32706 7.78077 10.3637 7.24159L13.964 6.28844C16.0006 5.74925 17.0189 5.47966 17.8168 5.92121C18.6147 6.36277 18.8805 7.34302 19.4122 9.30354L20.7333 14.1749C20.9594 15.0086 21.0724 15.4255 20.9482 15.8174M16.1356 19.8289C16.8124 19.6497 16.8179 19.6468 17.3443 19.1952L19.8137 17.0763C20.4872 16.4983 20.824 16.2094 20.9482 15.8174M16.1356 19.8289C16.1356 19.8289 16.6649 15.6951 17.8495 15.1499C19.1934 14.5314 20.9482 15.8174 20.9482 15.8174"/><path d="M16.4998 5.70106C16.4418 4.73501 16.2814 4.12689 15.8233 3.69086C15.1218 3.023 13.9959 3.01967 11.7442 3.01302L7.76373 3.00125C5.51202 2.9946 4.38616 2.99127 3.68869 3.655C2.99121 4.31874 2.9945 5.39032 3.00106 7.5335L3.01732 12.8376C3.02389 14.9808 3.02717 16.0524 3.72873 16.7202C4.43028 17.3881 5.55614 17.3914 7.80785 17.3981L8.42058 17.3999"/></symbol>
<symbol id="icon-recos" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.7949 16.9595L12.8605 19.0251C13.0639 19.2285 13.3054 19.3899 13.5712 19.5C13.837 19.6101 14.1219 19.6668 14.4096 19.6668C14.6973 19.6668 14.9822 19.6101 15.248 19.5C15.5138 19.3899 15.7553 19.2285 15.9588 19.0251C16.1622 18.8216 16.3236 18.5801 16.4337 18.3143C16.5438 18.0485 16.6005 17.7636 16.6005 17.4759C16.6005 17.1882 16.5438 16.9033 16.4337 16.6375C16.3236 16.3717 16.1622 16.1302 15.9588 15.9268"/><path d="M13.8933 13.861L16.4752 16.4429C16.8861 16.8538 17.4433 17.0846 18.0243 17.0846C18.6054 17.0846 19.1626 16.8538 19.5735 16.4429C19.9844 16.0321 20.2152 15.4748 20.2152 14.8938C20.2152 14.3127 19.9844 13.7555 19.5735 13.3446L15.5664 9.33746C14.9854 8.75725 14.1979 8.43135 13.3769 8.43135C12.5558 8.43135 11.7683 8.75725 11.1874 9.33746L10.2786 10.2463C9.86771 10.6572 9.31046 10.888 8.72941 10.888C8.14837 10.888 7.59112 10.6572 7.18026 10.2463C6.76939 9.83544 6.53857 9.27819 6.53857 8.69715C6.53857 8.1161 6.76939 7.55885 7.18026 7.14799L10.0823 4.2459C11.0245 3.30623 12.2531 2.70764 13.5738 2.5449C14.8944 2.38216 16.2316 2.66456 17.3737 3.34739L17.8591 3.63657C18.2988 3.90198 18.8217 3.99403 19.3256 3.89476L21.1227 3.53329"/><path d="M21.1226 2.50103L22.1554 13.8615H20.0899M2.53277 2.50103L1.5 13.8615L8.21301 20.5745C8.62387 20.9854 9.18112 21.2162 9.76217 21.2162C10.3432 21.2162 10.9005 20.9854 11.3113 20.5745C11.7222 20.1637 11.953 19.6064 11.953 19.0254C11.953 18.4443 11.7222 17.8871 11.3113 17.4762M2.53277 3.5338H10.7949"/></symbol>
<symbol id="icon-ask-ai" viewBox="0 0 24 24" fill="none">
  <path d="M11.9425 2.59998C13.0663 2.59998 14.1791 2.81983 15.2174 3.247C16.2557 3.67416 17.1991 4.30027 17.9938 5.08957C18.7884 5.87887 19.4188 6.8159 19.8489 7.84717C20.2789 8.87843 20.5003 9.98374 20.5003 11.1C20.5003 12.2162 20.2789 13.3215 19.8489 14.3528C19.4188 15.3841 18.7884 16.3211 17.9938 17.1104C17.1991 17.8997 16.2557 18.5258 15.2174 18.953C14.1791 19.3801 13.0663 19.6 11.9425 19.6C10.8187 19.6 9.70586 19.3801 8.66759 18.953C7.62931 18.5258 6.68591 17.8997 5.89125 17.1104C5.09658 16.3211 4.46622 15.3841 4.03616 14.3528C3.86628 13.9454 3.72897 13.5265 3.625 13.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22.5 21L18.5 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M8.37246 3.70488L7.60208 1.7021C7.59052 1.67204 7.57012 1.64619 7.54358 1.62796C7.51703 1.60973 7.48559 1.59998 7.45339 1.59998C7.42118 1.59998 7.38974 1.60973 7.36319 1.62796C7.33665 1.64619 7.31625 1.67204 7.30469 1.7021L6.53431 3.70488C6.52631 3.72568 6.51403 3.74458 6.49826 3.76035C6.4825 3.77611 6.4636 3.78839 6.44279 3.79639L4.44001 4.56678C4.40996 4.57834 4.38411 4.59873 4.36588 4.62528C4.34765 4.65182 4.33789 4.68327 4.33789 4.71547C4.33789 4.74767 4.34765 4.77912 4.36588 4.80566C4.38411 4.83221 4.40996 4.8526 4.44001 4.86417L6.44279 5.63455C6.4636 5.64255 6.4825 5.65483 6.49826 5.67059C6.51403 5.68636 6.52631 5.70526 6.53431 5.72607L7.30469 7.72885C7.31625 7.7589 7.33665 7.78475 7.36319 7.80298C7.38974 7.82121 7.42118 7.83097 7.45339 7.83097C7.48559 7.83097 7.51703 7.82121 7.54358 7.80298C7.57012 7.78475 7.59052 7.7589 7.60208 7.72885L8.37246 5.72607C8.38046 5.70526 8.39274 5.68636 8.40851 5.67059C8.42427 5.65483 8.44317 5.64255 8.46398 5.63455L10.4668 4.86417C10.4968 4.8526 10.5227 4.83221 10.5409 4.80566C10.5591 4.77912 10.5689 4.74767 10.5689 4.71547C10.5689 4.68327 10.5591 4.65182 10.5409 4.62528C10.5227 4.59873 10.4968 4.57834 10.4668 4.56678L8.46398 3.79639C8.44317 3.78839 8.42427 3.77611 8.40851 3.76035C8.39274 3.74458 8.38046 3.72568 8.37246 3.70488Z" style="fill:currentColor;stroke:none"/>
  <path d="M4.68971 8.00324L4.17613 6.66806C4.16842 6.64802 4.15482 6.63079 4.13713 6.61863C4.11943 6.60648 4.09846 6.59998 4.077 6.59998C4.05553 6.59998 4.03456 6.60648 4.01687 6.61863C3.99917 6.63079 3.98557 6.64802 3.97787 6.66806L3.46428 8.00324C3.45894 8.01711 3.45076 8.02971 3.44025 8.04022C3.42974 8.05073 3.41714 8.05892 3.40327 8.06425L2.06808 8.57784C2.04804 8.58555 2.03081 8.59915 2.01866 8.61684C2.00651 8.63454 2 8.6555 2 8.67697C2 8.69844 2.00651 8.7194 2.01866 8.7371C2.03081 8.7548 2.04804 8.76839 2.06808 8.7761L3.40327 9.28969C3.41714 9.29502 3.42974 9.30321 3.44025 9.31372C3.45076 9.32423 3.45894 9.33683 3.46428 9.3507L3.97787 10.6859C3.98557 10.7059 3.99917 10.7232 4.01687 10.7353C4.03456 10.7475 4.05553 10.754 4.077 10.754C4.09846 10.754 4.11943 10.7475 4.13713 10.7353C4.15482 10.7232 4.16842 10.7059 4.17613 10.6859L4.68971 9.3507C4.69505 9.33683 4.70324 9.32423 4.71375 9.31372C4.72426 9.30321 4.73685 9.29502 4.75073 9.28969L6.08591 8.7761C6.10595 8.76839 6.12318 8.7548 6.13533 8.7371C6.14749 8.7194 6.15399 8.69844 6.15399 8.67697C6.15399 8.6555 6.14749 8.63454 6.13533 8.61684C6.12318 8.59915 6.10595 8.58555 6.08591 8.57784L4.75073 8.06425C4.73685 8.05892 4.72426 8.05073 4.71375 8.04022C4.70324 8.02971 4.69505 8.01711 4.68971 8.00324Z" style="fill:currentColor;stroke:none"/>
  <path d="M13.4953 9.88475L12.2931 6.75934C12.2751 6.71244 12.2432 6.6721 12.2018 6.64365C12.1604 6.6152 12.1113 6.59998 12.0611 6.59998C12.0108 6.59998 11.9617 6.6152 11.9203 6.64365C11.8789 6.6721 11.8471 6.71244 11.829 6.75934L10.6268 9.88475C10.6143 9.91722 10.5952 9.94671 10.5706 9.97131C10.546 9.99591 10.5165 10.0151 10.484 10.0276L7.35858 11.2298C7.31168 11.2478 7.27134 11.2796 7.2429 11.3211C7.21445 11.3625 7.19922 11.4116 7.19922 11.4618C7.19922 11.5121 7.21445 11.5611 7.2429 11.6026C7.27134 11.644 7.31168 11.6758 7.35858 11.6939L10.484 12.8961C10.5165 12.9086 10.546 12.9277 10.5706 12.9523C10.5952 12.9769 10.6143 13.0064 10.6268 13.0389L11.829 16.1643C11.8471 16.2112 11.8789 16.2515 11.9203 16.28C11.9617 16.3084 12.0108 16.3237 12.0611 16.3237C12.1113 16.3237 12.1604 16.3084 12.2018 16.28C12.2432 16.2515 12.2751 16.2112 12.2931 16.1643L13.4953 13.0389C13.5078 13.0064 13.527 12.9769 13.5516 12.9523C13.5762 12.9277 13.6057 12.9086 13.6381 12.8961L16.7635 11.6939C16.8104 11.6758 16.8508 11.644 16.8792 11.6026C16.9077 11.5611 16.9229 11.5121 16.9229 11.4618C16.9229 11.4116 16.9077 11.3625 16.8792 11.3211C16.8508 11.2796 16.8104 11.2478 16.7635 11.2298L13.6381 10.0276C13.6057 10.0151 13.5762 9.99591 13.5516 9.97131C13.527 9.94671 13.5078 9.91722 13.4953 9.88475Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>

<symbol id="icon-ask-ai-brand" viewBox="0 0 70 66" fill="none">

  <circle cx="43" cy="39" r="21" fill="#6154F2"/>
  <path d="M67 63L57 53" stroke="url(#paint0_linear_895_23573)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M46.54 34.7697L43.5727 27.3769C43.5282 27.266 43.4496 27.1706 43.3474 27.1033C43.2452 27.036 43.124 27 43 27C42.876 27 42.7548 27.036 42.6526 27.1033C42.5504 27.1706 42.4718 27.266 42.4273 27.3769L39.46 34.7697C39.4292 34.8465 39.3819 34.9162 39.3211 34.9744C39.2604 35.0326 39.1876 35.0779 39.1075 35.1075L31.3933 37.9511C31.2776 37.9938 31.178 38.0691 31.1078 38.1671C31.0376 38.2651 31 38.3811 31 38.5C31 38.6189 31.0376 38.7349 31.1078 38.8329C31.178 38.9309 31.2776 39.0062 31.3933 39.0489L39.1075 41.8925C39.1876 41.9221 39.2604 41.9674 39.3211 42.0256C39.3819 42.0838 39.4292 42.1535 39.46 42.2303L42.4273 49.6231C42.4718 49.734 42.5504 49.8294 42.6526 49.8967C42.7548 49.964 42.876 50 43 50C43.124 50 43.2452 49.964 43.3474 49.8967C43.4496 49.8294 43.5282 49.734 43.5727 49.6231L46.54 42.2303C46.5708 42.1535 46.6181 42.0838 46.6789 42.0256C46.7396 41.9674 46.8124 41.9221 46.8925 41.8925L54.6067 39.0489C54.7224 39.0062 54.822 38.9309 54.8922 38.8329C54.9624 38.7349 55 38.6189 55 38.5C55 38.3811 54.9624 38.2651 54.8922 38.1671C54.822 38.0691 54.7224 37.9938 54.6067 37.9511L46.8925 35.1075C46.8124 35.0779 46.7396 35.0326 46.6789 34.9744C46.6181 34.9162 46.5708 34.8465 46.54 34.7697Z" fill="#F8F7F6"/>
  <path d="M25.7125 13.0672L23.858 8.24584C23.8301 8.17348 23.781 8.11126 23.7171 8.06738C23.6532 8.02349 23.5775 8 23.5 8C23.4225 8 23.3468 8.02349 23.2829 8.06738C23.219 8.11126 23.1699 8.17348 23.142 8.24584L21.2875 13.0672C21.2682 13.1173 21.2387 13.1628 21.2007 13.2007C21.1628 13.2387 21.1173 13.2682 21.0672 13.2875L16.2458 15.142C16.1735 15.1699 16.1113 15.219 16.0674 15.2829C16.0235 15.3468 16 15.4225 16 15.5C16 15.5775 16.0235 15.6532 16.0674 15.7171C16.1113 15.781 16.1735 15.8301 16.2458 15.858L21.0672 17.7125C21.1173 17.7318 21.1628 17.7613 21.2007 17.7993C21.2387 17.8372 21.2682 17.8827 21.2875 17.9328L23.142 22.7542C23.1699 22.8265 23.219 22.8887 23.2829 22.9326C23.3468 22.9765 23.4225 23 23.5 23C23.5775 23 23.6532 22.9765 23.7171 22.9326C23.781 22.8887 23.8301 22.8265 23.858 22.7542L25.7125 17.9328C25.7318 17.8827 25.7613 17.8372 25.7993 17.7993C25.8372 17.7613 25.8827 17.7318 25.9328 17.7125L30.7542 15.858C30.8265 15.8301 30.8887 15.781 30.9326 15.7171C30.9765 15.6532 31 15.5775 31 15.5C31 15.4225 30.9765 15.3468 30.9326 15.2829C30.8887 15.219 30.8265 15.1699 30.7542 15.142L25.9328 13.2875C25.8827 13.2682 25.8372 13.2387 25.7993 13.2007C25.7613 13.1628 25.7318 13.1173 25.7125 13.0672Z" fill="url(#paint1_linear_895_23573)"/>
  <path d="M9.71251 17.0672L7.85796 12.2458C7.83013 12.1735 7.78102 12.1113 7.71712 12.0674C7.65322 12.0235 7.57752 12 7.5 12C7.42248 12 7.34678 12.0235 7.28288 12.0674C7.21898 12.1113 7.16987 12.1735 7.14204 12.2458L5.28749 17.0672C5.26822 17.1173 5.23866 17.1628 5.20071 17.2007C5.16276 17.2387 5.11727 17.2682 5.06717 17.2875L0.245835 19.142C0.173483 19.1699 0.111263 19.219 0.0673772 19.2829C0.0234913 19.3468 0 19.4225 0 19.5C0 19.5775 0.0234913 19.6532 0.0673772 19.7171C0.111263 19.781 0.173483 19.8301 0.245835 19.858L5.06717 21.7125C5.11727 21.7318 5.16276 21.7613 5.20071 21.7993C5.23866 21.8372 5.26822 21.8827 5.28749 21.9328L7.14204 26.7542C7.16987 26.8265 7.21898 26.8887 7.28288 26.9326C7.34678 26.9765 7.42248 27 7.5 27C7.57752 27 7.65322 26.9765 7.71712 26.9326C7.78102 26.8887 7.83013 26.8265 7.85796 26.7542L9.71251 21.9328C9.73178 21.8827 9.76134 21.8372 9.79929 21.7993C9.83724 21.7613 9.88273 21.7318 9.93283 21.7125L14.7542 19.858C14.8265 19.8301 14.8887 19.781 14.9326 19.7171C14.9765 19.6532 15 19.5775 15 19.5C15 19.4225 14.9765 19.3468 14.9326 19.2829C14.8887 19.219 14.8265 19.1699 14.7542 19.142L9.93283 17.2875C9.88273 17.2682 9.83724 17.2387 9.79929 17.2007C9.76134 17.1628 9.73178 17.1173 9.71251 17.0672Z" fill="url(#paint2_linear_895_23573)"/>
  <path d="M16.475 29.3781L15.2386 26.1639C15.2201 26.1157 15.1873 26.0742 15.1447 26.0449C15.1021 26.0157 15.0517 26 15 26C14.9483 26 14.8979 26.0157 14.8553 26.0449C14.8127 26.0742 14.7799 26.1157 14.7614 26.1639L13.525 29.3781C13.5121 29.4115 13.4924 29.4418 13.4671 29.4671C13.4418 29.4924 13.4115 29.5121 13.3781 29.525L10.1639 30.7614C10.1157 30.7799 10.0742 30.8127 10.0449 30.8553C10.0157 30.8979 10 30.9483 10 31C10 31.0517 10.0157 31.1021 10.0449 31.1447C10.0742 31.1873 10.1157 31.2201 10.1639 31.2386L13.3781 32.475C13.4115 32.4879 13.4418 32.5076 13.4671 32.5329C13.4924 32.5582 13.5121 32.5885 13.525 32.6219L14.7614 35.8361C14.7799 35.8843 14.8127 35.9258 14.8553 35.9551C14.8979 35.9843 14.9483 36 15 36C15.0517 36 15.1021 35.9843 15.1447 35.9551C15.1873 35.9258 15.2201 35.8843 15.2386 35.8361L16.475 32.6219C16.4879 32.5885 16.5076 32.5582 16.5329 32.5329C16.5582 32.5076 16.5885 32.4879 16.6219 32.475L19.8361 31.2386C19.8843 31.2201 19.9258 31.1873 19.9551 31.1447C19.9843 31.1021 20 31.0517 20 31C20 30.9483 19.9843 30.8979 19.9551 30.8553C19.9258 30.8127 19.8843 30.7799 19.8361 30.7614L16.6219 29.525C16.5885 29.5121 16.5582 29.4924 16.5329 29.4671C16.5076 29.4418 16.4879 29.4115 16.475 29.3781Z" fill="url(#paint3_linear_895_23573)"/>
  <path d="M15.475 3.37811L14.2386 0.16389C14.2201 0.115656 14.1873 0.0741758 14.1447 0.0449185C14.1021 0.0156613 14.0517 0 14 0C13.9483 0 13.8979 0.0156613 13.8553 0.0449185C13.8127 0.0741758 13.7799 0.115656 13.7614 0.16389L12.525 3.37811C12.5121 3.41151 12.4924 3.44184 12.4671 3.46714C12.4418 3.49244 12.4115 3.51215 12.3781 3.52499L9.16389 4.76136C9.11566 4.77992 9.07418 4.81265 9.04492 4.85525C9.01566 4.89785 9 4.94832 9 5C9 5.05168 9.01566 5.10215 9.04492 5.14475C9.07418 5.18735 9.11566 5.22008 9.16389 5.23864L12.3781 6.47501C12.4115 6.48785 12.4418 6.50756 12.4671 6.53286C12.4924 6.55816 12.5121 6.58849 12.525 6.62189L13.7614 9.83611C13.7799 9.88434 13.8127 9.92582 13.8553 9.95508C13.8979 9.98434 13.9483 10 14 10C14.0517 10 14.1021 9.98434 14.1447 9.95508C14.1873 9.92582 14.2201 9.88434 14.2386 9.83611L15.475 6.62189C15.4879 6.58849 15.5076 6.55816 15.5329 6.53286C15.5582 6.50756 15.5885 6.48785 15.6219 6.47501L18.8361 5.23864C18.8843 5.22008 18.9258 5.18735 18.9551 5.14475C18.9843 5.10215 19 5.05168 19 5C19 4.94832 18.9843 4.89785 18.9551 4.85525C18.9258 4.81265 18.8843 4.77992 18.8361 4.76136L15.6219 3.52499C15.5885 3.51215 15.5582 3.49244 15.5329 3.46714C15.5076 3.44184 15.4879 3.41151 15.475 3.37811Z" fill="url(#paint4_linear_895_23573)"/>
  <defs>
    <linearGradient id="paint0_linear_895_23573" x1="62" y1="53" x2="62" y2="63" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6154F2"/>
      <stop offset="1" stop-color="#5E4FFF"/>
    </linearGradient>
    <linearGradient id="paint1_linear_895_23573" x1="23.5" y1="8" x2="23.5" y2="23" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6154F2"/>
      <stop offset="1" stop-color="#5E4FFF"/>
    </linearGradient>
    <linearGradient id="paint2_linear_895_23573" x1="7.5" y1="12" x2="7.5" y2="27" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6154F2"/>
      <stop offset="1" stop-color="#5E4FFF"/>
    </linearGradient>
    <linearGradient id="paint3_linear_895_23573" x1="15" y1="26" x2="15" y2="36" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6154F2"/>
      <stop offset="1" stop-color="#5E4FFF"/>
    </linearGradient>
    <linearGradient id="paint4_linear_895_23573" x1="14" y1="0" x2="14" y2="10" gradientUnits="userSpaceOnUse">
      <stop stop-color="#6154F2"/>
      <stop offset="1" stop-color="#5E4FFF"/>
    </linearGradient>
  </defs>
</symbol>
<symbol id="icon-profile" viewBox="0 0 24 24">
  <path style="fill:currentColor;stroke:none" d="M12.2618 2.26074C12.4165 2.26698 12.6968 2.27622 13.2267 2.28906C14.9328 2.33042 16.292 2.36181 17.3761 2.54395C18.4912 2.73135 19.3923 3.08912 20.1554 3.82812C20.9179 4.56659 21.2927 5.43182 21.4855 6.50293C21.6714 7.53576 21.6972 8.82165 21.7325 10.4209C21.7559 11.4756 21.7559 12.5244 21.7325 13.5791C21.6972 15.1783 21.6714 16.4642 21.4855 17.4971C21.2927 18.5682 20.9179 19.4334 20.1554 20.1719C19.3923 20.9109 18.4912 21.2686 17.3761 21.4561C16.292 21.6382 14.9328 21.6696 13.2267 21.7109C12.6968 21.7238 12.4165 21.733 12.2618 21.7393C12.1394 21.7442 12.0546 21.75 12.0001 21.75C11.9457 21.75 11.8608 21.7442 11.7384 21.7393C11.5838 21.733 11.3035 21.7238 10.7736 21.7109C9.06746 21.6696 7.70825 21.6382 6.62415 21.4561C5.50901 21.2687 4.608 20.9109 3.84485 20.1719C3.08232 19.4334 2.70759 18.5682 2.51477 17.4971C2.32887 16.4642 2.30305 15.1784 2.2677 13.5791C2.24438 12.5244 2.24439 11.4756 2.2677 10.4209C2.30305 8.82164 2.32887 7.53576 2.51477 6.50293C2.70759 5.4318 3.08232 4.5666 3.84485 3.82812C4.608 3.08914 5.50901 2.73134 6.62415 2.54395C7.70825 2.36182 9.06746 2.33041 10.7736 2.28906C11.3035 2.27622 11.5838 2.26697 11.7384 2.26074C11.8608 2.2558 11.9456 2.25 12.0001 2.25C12.0546 2.25001 12.1394 2.2558 12.2618 2.26074ZM9.29993 17.25C8.09374 17.25 7.3385 17.6515 6.81848 18.1533C6.35923 18.5966 6.05422 19.1494 5.80872 19.6895C6.10897 19.8125 6.45603 19.9075 6.87317 19.9775C7.8272 20.1378 9.06042 20.1695 10.8097 20.2119C11.3439 20.2249 11.6324 20.2345 11.798 20.2412C11.8811 20.2446 11.9333 20.2464 11.9669 20.248C12.004 20.2498 12.0035 20.25 12.0001 20.25C11.9966 20.25 11.9957 20.2499 12.0333 20.248C12.067 20.2464 12.1192 20.2446 12.2023 20.2412C12.3678 20.2345 12.6564 20.2249 13.1906 20.2119C14.9398 20.1695 16.1731 20.1378 17.1271 19.9775C17.5435 19.9076 17.8897 19.8122 18.1896 19.6895C17.9443 19.1496 17.6409 18.5965 17.1818 18.1533C16.6618 17.6515 15.9065 17.2501 14.7003 17.25H9.29993ZM11.9669 3.75195C11.9333 3.75357 11.8811 3.75544 11.798 3.75879C11.6324 3.76546 11.3439 3.77514 10.8097 3.78809C9.06042 3.83048 7.8272 3.86222 6.87317 4.02246C5.95033 4.1775 5.36605 4.4422 4.88782 4.90527C4.40909 5.36894 4.14473 5.9164 3.99133 6.76855C3.83102 7.65915 3.80409 8.80767 3.7677 10.4541C3.74487 11.4867 3.74487 12.5133 3.7677 13.5459C3.8041 15.1923 3.83102 16.3409 3.99133 17.2314C4.10915 17.8859 4.29344 18.3598 4.58899 18.7549C4.85947 18.21 5.23185 17.5999 5.77649 17.0742C6.57723 16.3014 7.70647 15.75 9.29993 15.75H14.7003C16.2935 15.7501 17.4221 16.3015 18.2228 17.0742C18.7676 17.6 19.1388 18.2108 19.4093 18.7559C19.7055 18.3605 19.891 17.8867 20.0089 17.2314C20.1692 16.3409 20.1961 15.1923 20.2325 13.5459C20.2554 12.5133 20.2554 11.4867 20.2325 10.4541C20.1961 8.80769 20.1692 7.65914 20.0089 6.76855C19.8555 5.91643 19.5911 5.36893 19.1124 4.90527C18.6342 4.44218 18.0499 4.17752 17.1271 4.02246C16.1731 3.86221 14.9398 3.83049 13.1906 3.78809C12.6564 3.77514 12.3678 3.76546 12.2023 3.75879C12.1192 3.75544 12.067 3.75357 12.0333 3.75195C11.9957 3.75014 11.9966 3.75 12.0001 3.75C12.0035 3.75 12.0039 3.75017 11.9669 3.75195ZM12.0001 5.40039C14.4023 5.40055 16.3495 7.34784 16.3497 9.75C16.3497 12.1523 14.4024 14.1004 12.0001 14.1006C9.59774 14.1005 7.64954 12.1524 7.64954 9.75C7.64975 7.34778 9.59787 5.40046 12.0001 5.40039ZM12.0001 6.90039C10.4263 6.90046 9.14975 8.17621 9.14954 9.75C9.14954 11.324 10.4262 12.6005 12.0001 12.6006C13.574 12.6004 14.8497 11.3239 14.8497 9.75C14.8495 8.17626 13.5739 6.90055 12.0001 6.90039Z"/>
</symbol>
<symbol id="icon-messages" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.09436 11.2288C6.03221 10.8282 5.99996 10.4179 5.99996 10C5.99996 5.58172 9.60525 2 14.0526 2C18.4999 2 22.1052 5.58172 22.1052 10C22.1052 10.9981 21.9213 11.9535 21.5852 12.8345C21.5154 13.0175 21.4804 13.109 21.4646 13.1804C21.4489 13.2512 21.4428 13.301 21.4411 13.3735C21.4394 13.4466 21.4493 13.5272 21.4692 13.6883L21.8717 16.9585C21.9153 17.3125 21.9371 17.4895 21.8782 17.6182C21.8266 17.731 21.735 17.8205 21.6211 17.8695C21.4911 17.9254 21.3146 17.8995 20.9617 17.8478L17.7765 17.3809C17.6101 17.3565 17.527 17.3443 17.4512 17.3448C17.3763 17.3452 17.3245 17.3507 17.2511 17.3661C17.177 17.3817 17.0823 17.4172 16.893 17.4881C16.0097 17.819 15.0524 18 14.0526 18C13.6344 18 13.2237 17.9683 12.8227 17.9073M7.63158 22C10.5965 22 13 19.5376 13 16.5C13 13.4624 10.5965 11 7.63158 11C4.66668 11 2.26316 13.4624 2.26316 16.5C2.26316 17.1106 2.36028 17.6979 2.53955 18.2467C2.61533 18.4787 2.65322 18.5947 2.66566 18.6739C2.67864 18.7567 2.68091 18.8031 2.67608 18.8867C2.67145 18.9668 2.65141 19.0573 2.61134 19.2383L2 22L4.9948 21.591C5.15827 21.5687 5.24 21.5575 5.31137 21.558C5.38652 21.5585 5.42641 21.5626 5.50011 21.5773C5.5701 21.5912 5.67416 21.6279 5.88227 21.7014C6.43059 21.8949 7.01911 22 7.63158 22Z"/></symbol>
<symbol id="icon-directory" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5556 20.5C17.5556 18.6235 15.0678 17.1026 12 17.1026C8.93222 17.1026 6.44444 18.6235 6.44444 20.5M22 17.1026C22 15.7097 20.6289 14.5127 18.6667 13.9884M2 17.1026C2 15.7097 3.37111 14.5127 5.33333 13.9884M18.6667 9.4427C18.9958 9.1461 19.2642 8.7861 19.4564 8.3834C19.6486 7.9807 19.7608 7.54325 19.7865 7.09621C19.8122 6.64917 19.751 6.20135 19.6063 5.77852C19.4616 5.35569 19.2363 4.96619 18.9434 4.63242C18.6505 4.29864 18.2957 4.02719 17.8995 3.83365C17.5032 3.64012 17.0734 3.52834 16.6346 3.50473C16.1959 3.48111 15.7569 3.54614 15.3429 3.69608C14.9288 3.84601 14.548 4.07788 14.2222 4.37836M5.33333 9.4427C4.68033 8.8404 4.28773 7.99919 4.2413 7.10282C4.19486 6.20645 4.49837 5.32778 5.08551 4.65874C5.67265 3.98971 6.49571 3.58469 7.3749 3.53215C8.25409 3.47962 9.11795 3.78384 9.77778 4.37836M12 13.7053C11.1159 13.7053 10.2681 13.3473 9.64298 12.7102C9.01786 12.0731 8.66667 11.2089 8.66667 10.3079C8.66667 9.40686 9.01786 8.54273 9.64298 7.9056C10.2681 7.26847 11.1159 6.91053 12 6.91053C12.8841 6.91053 13.7319 7.26847 14.357 7.9056C14.9821 8.54273 15.3333 9.40686 15.3333 10.3079C15.3333 11.2089 14.9821 12.0731 14.357 12.7102C13.7319 13.3473 12.8841 13.7053 12 13.7053Z"/></symbol>
<symbol id="icon-events" viewBox="0 0 24 24" fill="none"><path d="M2.93007 14.5294C3.00252 17.8068 3.03874 19.4455 4.29229 20.6594C5.54583 21.8733 7.29045 21.9155 10.7797 22.0001H13.2204C16.7096 21.9155 18.4542 21.8733 19.7078 20.6594C20.9613 19.4455 20.9975 17.8068 21.07 14.5294C21.0933 13.4756 21.0933 12.428 21.07 11.3742C20.9975 8.0968 20.9613 6.45811 19.7078 5.24421C18.4542 4.03031 16.7096 3.98802 13.2204 3.90345L10.7797 3.90344C7.29044 3.98801 5.54583 4.03029 4.29228 5.2442C3.03874 6.4581 3.00252 8.09679 2.93007 11.3742C2.90677 12.428 2.90677 13.4756 2.93007 14.5294Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.7742 2.00021V5.72839" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.03882 2.00021V5.72839" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.37854 9.45656L20.6213 9.45656" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 13.1627L7 13.1627M17 13.1627L15.5 13.1627M12.75 13.1627L11.25 13.1627M8.5 16.5001L7 16.5001M12.75 16.5001L11.25 16.5001" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="icon-amenities" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20C2.22717 20.3165 2.52797 20.5729 2.87642 20.7471C3.22488 20.9213 3.6105 21.0081 4 21C4.3895 21.0081 4.77512 20.9213 5.12358 20.7471C5.47203 20.5729 5.77283 20.3165 6 20C6.22717 19.6835 6.52797 19.427 6.87642 19.2528C7.22488 19.0786 7.6105 18.9918 8 19C8.3895 18.9918 8.77512 19.0786 9.12358 19.2528C9.47203 19.427 9.77283 19.6835 10 20C10.2272 20.3165 10.528 20.5729 10.8764 20.7471C11.2249 20.9213 11.6105 21.0081 12 21C12.3895 21.0081 12.7751 20.9213 13.1236 20.7471C13.472 20.5729 13.7728 20.3165 14 20C14.2272 19.6835 14.528 19.427 14.8764 19.2528C15.2249 19.0786 15.6105 18.9918 16 19C16.3895 18.9918 16.7751 19.0786 17.1236 19.2528C17.472 19.427 17.7728 19.6835 18 20C18.2272 20.3165 18.528 20.5729 18.8764 20.7471C19.2249 20.9213 19.6105 21.0081 20 21C20.3895 21.0081 20.7751 20.9213 21.1236 20.7471C21.472 20.5729 21.7728 20.3165 22 20"/><path d="M2 16C2.22717 16.3165 2.52797 16.5729 2.87642 16.7471C3.22488 16.9213 3.6105 17.0081 4 17C4.3895 17.0081 4.77512 16.9213 5.12358 16.7471C5.47203 16.5729 5.77283 16.3165 6 16C6.22717 15.6835 6.52797 15.427 6.87642 15.2528C7.22488 15.0786 7.6105 14.9918 8 15C8.3895 14.9918 8.77512 15.0786 9.12358 15.2528C9.47203 15.427 9.77283 15.6835 10 16C10.2272 16.3165 10.528 16.5729 10.8764 16.7471C11.2249 16.9213 11.6105 17.0081 12 17C12.3895 17.0081 12.7751 16.9213 13.1236 16.7471C13.472 16.5729 13.7728 16.3165 14 16C14.2272 15.6835 14.528 15.427 14.8764 15.2528C15.2249 15.0786 15.6105 14.9918 16 15C16.3895 14.9918 16.7751 15.0786 17.1236 15.2528C17.472 15.427 17.7728 15.6835 18 16C18.2272 16.3165 18.528 16.5729 18.8764 16.7471C19.2249 16.9213 19.6105 17.0081 20 17C20.3895 17.0081 20.7751 16.9213 21.1236 16.7471C21.472 16.5729 21.7728 16.3165 22 16"/><path d="M15 12V4.5C15 4.10218 15.158 3.72064 15.4393 3.43934C15.7206 3.15804 16.1022 3 16.5 3C16.8978 3 17.2794 3.15804 17.5607 3.43934C17.842 3.72064 18 4.10218 18 4.5"/><path d="M9 12V4.5C9 4.10218 8.84196 3.72064 8.56066 3.43934C8.27936 3.15804 7.89782 3 7.5 3C7.10218 3 6.72064 3.15804 6.43934 3.43934C6.15804 3.72064 6 4.10218 6 4.5"/><path d="M15 5H9"/><path d="M9 10H15"/></symbol>
<symbol id="icon-approval" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.40002 7.33334H12.9M6.59998 10.8889H9.29998M17.6118 6.39216V5.76471C17.6118 3.68552 16.0417 2 14.1049 2H10.0136C6.14012 2 3 5.37103 3 9.52941V15.8039C3 17.8831 4.57006 19.5686 6.50682 19.5686H9.67059"/><path d="M13.9072 17.4714L13.2857 22L16.3043 20.5946C16.4005 20.5387 16.4487 20.5108 16.5 20.4999C16.5454 20.4902 16.5925 20.4902 16.6379 20.4999C16.6892 20.5108 16.7373 20.5387 16.8335 20.5946L19.7143 22L19.0935 17.471M21 13.9111C21 16.3166 18.9853 18.2667 16.5 18.2667C14.0147 18.2667 12 16.3166 12 13.9111C12 11.5056 14.0147 9.55556 16.5 9.55556C18.9853 9.55556 21 11.5056 21 13.9111Z"/></symbol>
<symbol id="icon-filehub" viewBox="0 0 24 24" fill="none"><path d="M6.34073 20.1814L15.3903 22.3429C17.6947 22.737 19.8823 21.1883 20.2763 18.8839L22.0601 8.45269C22.4542 6.14828 20.9055 3.96075 18.6011 3.56669L17.0364 3.29912" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9.03158 1.8066L13.7553 1.50404C15.5465 1.38935 17.0917 2.74842 17.2064 4.53965L17.9521 16.1828C18.0669 17.974 16.7077 19.5191 14.9165 19.6339L6.20099 20.1921C4.40974 20.3068 2.86463 18.9478 2.7499 17.1565L2.25983 9.50519C2.00389 5.50931 5.03571 2.06253 9.03158 1.8066Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.1792 8.10718L12.9172 7.75747" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5237 11.1176L13.1509 10.9237" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.59119 14.5175L13.3845 14.0899" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="icon-dues" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.8C4 6.11984 4 5.27976 4.32698 4.63803C4.6146 4.07354 5.07354 3.6146 5.63803 3.32698C6.27976 3 7.11984 3 8.8 3H15.2C16.8802 3 17.7202 3 18.362 3.32698C18.9265 3.6146 19.3854 4.07354 19.673 4.63803C20 5.27976 20 6.11984 20 7.8V21L17.25 19L14.75 21L12 19L9.25 21L6.75 19L4 21V7.8Z"/><path d="M16 10.75H14.125C13.5037 10.75 13 11.2537 13 11.875C13 12.4963 13.5037 13 14.125 13H14.875C15.4963 13 16 13.5037 16 14.125C16 14.7463 15.4963 15.25 14.875 15.25H13M14.5 10V10.75M14.5 15.25V16"/><path d="M8 7H16"/><path d="M10.0002 11.0005H8.00024"/></symbol>
<symbol id="icon-violations" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.63989V10.0399V12.4399M12 15.8H12.012"/><path d="M11.2148 21.7346C11.4638 21.8735 11.5884 21.943 11.7641 21.979C11.9005 22.007 12.0995 22.007 12.2359 21.979C12.4116 21.943 12.5362 21.8735 12.7852 21.7346C14.9768 20.5122 21 16.6722 21 11.3925V7.53911C21 6.67912 21 6.24913 20.8529 5.87951C20.7229 5.55298 20.5118 5.26163 20.2376 5.03064C19.9273 4.76916 19.5062 4.61818 18.664 4.31622L12.632 2.15346C12.3981 2.06961 12.2812 2.02768 12.1609 2.01106C12.0542 1.99631 11.9458 1.99631 11.8391 2.01106C11.7188 2.02768 11.6019 2.06961 11.368 2.15347L5.33596 4.31622C4.49377 4.61818 4.07268 4.76916 3.76237 5.03064C3.48823 5.26163 3.27706 5.55298 3.14711 5.87951C3 6.24913 3 6.67912 3 7.53911V11.3925C3 16.6722 9.02321 20.5122 11.2148 21.7346Z"/></symbol>
<symbol id="icon-finances" viewBox="0 0 24 24" fill="none"><path d="M21.2245 15.8886C20.5879 17.3946 19.5921 18.7217 18.3242 19.7538C17.0564 20.7859 15.5551 21.4916 13.9516 21.8093C12.3481 22.1269 10.6912 22.0469 9.12577 21.576C7.56035 21.1052 6.13406 20.258 4.9716 19.1085C3.80914 17.9589 2.94591 16.542 2.45737 14.9817C1.96884 13.4214 1.86987 11.7651 2.16912 10.1576C2.46838 8.55018 3.15675 7.04054 4.17404 5.76067C5.19134 4.48081 6.50659 3.4697 8.00481 2.81574M21.2533 8.16418C21.6539 9.1316 21.8997 10.1543 21.9831 11.1949C22.0037 11.4519 22.014 11.5804 21.9629 11.6962C21.9203 11.7929 21.8359 11.8844 21.7429 11.9347C21.6316 11.9948 21.4926 11.9948 21.2145 11.9948H12.8083C12.5281 11.9948 12.388 11.9948 12.2809 11.9402C12.1868 11.8923 12.1102 11.8157 12.0623 11.7215C12.0077 11.6145 12.0077 11.4743 12.0077 11.194V2.78571C12.0077 2.50757 12.0077 2.3685 12.0679 2.25717C12.1181 2.16417 12.2096 2.0797 12.3063 2.03706C12.422 1.98602 12.5505 1.99632 12.8075 2.01693C13.8477 2.10035 14.8702 2.34616 15.8374 2.74687C17.0515 3.24992 18.1547 3.98724 19.084 4.91674C20.0133 5.84625 20.7504 6.94973 21.2533 8.16418Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="icon-community-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 18.1666V10.9316C21 10.3573 21 10.0701 20.926 9.80564C20.8604 9.57137 20.7526 9.35103 20.608 9.15544C20.4447 8.93465 20.218 8.75834 19.7646 8.40573L12.9823 3.13058C12.631 2.85733 12.4553 2.7207 12.2613 2.66819C12.0902 2.62185 11.9098 2.62185 11.7387 2.66819C11.5447 2.7207 11.369 2.85733 11.0177 3.13058L4.23539 8.40571C3.78202 8.75833 3.55534 8.93464 3.39203 9.15544C3.24737 9.35103 3.1396 9.57137 3.07403 9.80564C3 10.0701 3 10.3573 3 10.9316V18.1666C3 19.2867 3 19.8467 3.21799 20.2745C3.40973 20.6509 3.71569 20.9568 4.09202 21.1486C4.51984 21.3666 5.0799 21.3666 6.2 21.3666H17.8C18.9201 21.3666 19.4802 21.3666 19.908 21.1486C20.2843 20.9568 20.5903 20.6509 20.782 20.2745C21 19.8467 21 19.2867 21 18.1666Z"/><path d="M12 16.8666V12.8666M12 8.86657H12.01"/></symbol>
<symbol id="icon-notifications" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18.5 15.5C20.433 15.5 22 12.5899 22 9C22 5.41015 20.433 2.5 18.5 2.5M18.5 15.5C16.567 15.5 15 12.5899 15 9C15 5.41015 16.567 2.5 18.5 2.5M18.5 15.5L5.44355 13.1261C4.51605 12.9575 4.05231 12.8731 3.67733 12.689C2.91447 12.3142 2.34636 11.6335 2.11414 10.8159C2 10.414 2 9.9427 2 9C2 8.0573 2 7.58595 2.11414 7.18407C2.34636 6.36649 2.91447 5.68577 3.67733 5.31105C4.05231 5.12685 4.51605 5.04254 5.44354 4.8739L18.5 2.5M5 13.5L5.39386 20.014C5.43126 20.5376 5.44996 20.7995 5.56387 20.9979C5.66417 21.1726 5.81489 21.3129 5.99629 21.4005C6.20232 21.5 6.46481 21.5 6.98979 21.5H8.7722C9.37234 21.5 9.67242 21.5 9.89451 21.3803C10.0897 21.2751 10.2443 21.1081 10.3342 20.9055C10.4365 20.6749 10.4135 20.3757 10.3675 19.7773L10 14" />
</symbol>
<symbol id="icon-swimmer" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="9" cy="7" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5" />
  <path d="M4 14c2.5-2 5.5-2.5 8-1.5 2.5 1 5.5 1 8-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  <path d="M6 18h12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  <path d="M14 10l2 2 3-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
</symbol>
<symbol id="icon-trash-bin" viewBox="0 0 20 20" fill="none">
  <path
    d="M7.5 2.5H12.5M2.5 5H17.5M15.8333 5L15.2489 13.7661C15.1612 15.0813 15.1174 15.7389 14.8333 16.2375C14.5833 16.6765 14.206 17.0294 13.7514 17.2497C13.235 17.5 12.5759 17.5 11.2578 17.5H8.74221C7.42409 17.5 6.76503 17.5 6.24861 17.2497C5.79396 17.0294 5.41674 16.6765 5.16665 16.2375C4.88259 15.7389 4.83875 15.0813 4.75107 13.7661L4.16667 5M8.33333 8.75V12.9167M11.6667 8.75V12.9167"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</symbol>
  <symbol id="icon-nav-newsfeed" viewBox="0 0 24 24"><use href="#icon-newsfeed" width="24" height="24"/></symbol>
  <symbol id="icon-nav-communities" viewBox="0 0 24 24"><use href="#icon-community" width="24" height="24"/></symbol>
  <symbol id="icon-nav-recos" viewBox="0 0 24 24"><use href="#icon-recos" width="24" height="24"/></symbol>
  <symbol id="icon-nav-ask-ai" viewBox="0 0 24 24"><use href="#icon-ask-ai" width="24" height="24"/></symbol>
  <symbol id="icon-nav-profile" viewBox="0 0 24 24"><use href="#icon-profile" width="24" height="24"/></symbol>
  <symbol id="icon-bonfire" viewBox="0 0 24 24"><use href="#icon-community" width="24" height="24"/></symbol>
</svg>


```

### 10.2 Extra symbols (newsfeed / post chrome — 16×16)

Add inside the same hidden `<svg>` root **after** the symbols above (merge into one defs block in your app).

```xml
<symbol id="icon-comment" viewBox="0 0 16 16" fill="none">
  <path d="M13.8511 11.4052C13.0747 12.1746 11.825 12.1746 9.32553 12.1746C8.95408 12.1828 8.65823 12.2108 8.36758 12.2764C7.07563 12.5992 4.94672 14.4341 4.30128 13.9688C4.00541 13.6911 4.13599 12.4185 4.00541 12.2323C3.96198 12.1704 3.86197 12.1522 3.66196 12.1157C3.01073 11.9969 2.50704 11.7601 2.14888 11.4052C0.883723 10.1514 0.883722 4.27399 2.14888 3.02023C3.58201 1.60003 12.418 1.60003 13.8511 3.02023C15.1163 4.27398 15.1163 10.1514 13.8511 11.4052Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</symbol>
<symbol id="icon-add-reaction" viewBox="0 0 16 16" fill="none">
  <path d="M14.6666 7.99967C14.6666 4.31778 11.6819 1.33301 7.99998 1.33301C4.31808 1.33301 1.33331 4.31778 1.33331 7.99967C1.33331 11.6816 4.31808 14.6663 7.99998 14.6663M5.33331 9.33301C5.33331 9.33301 6.33331 10.6663 7.99998 10.6663C9.66665 10.6663 10.6666 9.33301 10.6666 9.33301M9.99998 5.99967H10.0066M5.33331 5.99967H6.66665M10.3333 5.99967C10.3333 6.18377 10.1841 6.33301 9.99998 6.33301C9.81589 6.33301 9.66665 6.18377 9.66665 5.99967C9.66665 5.81558 9.81589 5.66634 9.99998 5.66634C10.1841 5.66634 10.3333 5.81558 10.3333 5.99967Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M13 15V11M11 13H15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>
<symbol id="icon-chevron-right" viewBox="0 0 20 20" fill="none">
  <path d="M13.082 9.52637C13.3222 9.82091 13.3048 10.2557 13.0303 10.5303L8.03027 15.5303C7.73741 15.8231 7.26263 15.8231 6.96973 15.5303C6.67683 15.2374 6.67683 14.7626 6.96973 14.4697L11.4395 10L6.96973 5.53027C6.67683 5.23738 6.67683 4.76262 6.96973 4.46973C7.26263 4.17692 7.73741 4.17686 8.03027 4.46973L13.0303 9.46973L13.082 9.52637Z" fill="currentColor"/>
</symbol>
```

---

## 11. Device frame (optional prototype chrome)

375pt-wide logical screen inside rounded “phone” shell:

```css
.device-preview {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(20px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom));
  background: var(--preview-chrome-bg);
}
.device-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(399px, calc(100vw - 32px));
  height: min(812px, calc(100dvh - 48px));
  padding: 12px;
  border-radius: 44px;
  background: linear-gradient(145deg, #3a3a3c 0%, #1c1c1e 45%, #2c2c2e 100%);
  box-shadow: 0 28px 72px rgba(0,0,0,0.38), 0 10px 28px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.07);
  transform: translateZ(0);
}
.screen {
  width: 100%;
  max-width: 375px;
  margin: 0 auto;
  min-height: 100%;
  background: var(--bg-base);
  display: flex;
  flex-direction: column;
  padding-bottom: var(--tabbar-stack);
}
```

---

## 12. Tab bar auto-hide (optional JS)

On scroll down, add class `bf-tabbar-scroll-hidden` to `<html>`; remove on scroll up. CSS:

```css
@media (prefers-reduced-motion: no-preference) {
  .tabbar { transition: transform 0.32s cubic-bezier(0.32, 0.72, 0, 1); }
  html.bf-tabbar-scroll-hidden .tabbar {
    transform: translate3d(-50%, calc(100% + 20px), 0);
  }
}
```

---

*End of standalone pack. Figma file lists additional component variants (form states, post cards, etc.); this document captures the tokens and reusable shell patterns used across the Bonfire HTML prototype.*
