// dsh-desktop-acrylic — browser half (client plugin bundle). GENERATED FILE:
// run `node scripts/build.mjs` to regenerate from src/client.tpl.js + src/theme.mjs.
//
// Loaded by dsh-client-modules and executed through the vendored cordis
// Loader's lazy-CJS module table (window.__ModuleLoader__.load). The factory
// body is plain CJS with require() resolved against the shell's module table,
// the same shape the shipped ui-* packages and dsh-catppuccin emit.
//
// Everything here works *through the theme runtime*:
//   1. two Tokyo Night skins (dark / day) are registered as ordinary themes,
//      so switching is the runtime's own preference switch;
//   2. a settings row offers 暗色 / 亮色 / 默认 plus global font options;
//   3. the acrylic chrome layer (sidebar, top bar, dock) is mounted only while
//      one of our themes is active; floating surfaces blur through the
//      `--dsw-menu-backdrop-filter` token each skin already carries;
//   4. the plugin reports its own state to the host route, so the result can be
//      verified without looking at the screen.
window.__ModuleLoader__.load({
	id: "dsh-desktop-acrylic",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _store = require("@deepseek-ai/dsh-client-store");

		//#region tokyo-night: generated data
		/** Skin catalog (from src/theme.mjs): [night, day]. */
		const SKINS = /*__SKINS__*/ [];
		/**
		 * `<version>+<styles hash>` of the bundle that is running (from build.mjs).
		 * Reported to the host so the state file proves which build is live.
		 */
		const BUNDLE_TAG = /*__BUNDLE_TAG__*/ "";
		/** Acrylic tuning (from src/theme.mjs). */
		const ACRYLIC = /*__ACRYLIC__*/ {};
		/** Stage switch: whether the blur layer ships in this build. */
		const ACRYLIC_ENABLED = /*__ACRYLIC_ENABLED__*/ false;
		/** Page base CSS — always mounted while one of our themes is active. */
		const BASE_CSS = /*__BASE_CSS__*/ "";
		/** Chrome blur layer, generated from ACRYLIC (from src/theme.mjs). */
		const CHROME_CSS = /*__CHROME_CSS__*/ "";
		/** Candidate containers for the blur layer (from src/theme.mjs). */
		const HOST_SELECTORS = /*__HOST_SELECTORS__*/ [];
		/** Attribute that arms the layer on one container (from src/theme.mjs). */
		const HOST_ATTRIBUTE = /*__HOST_ATTRIBUTE__*/ "data-dwa-blur";
		/** Containers that get the static frosted texture (from src/theme.mjs). */
		const FROST_SELECTORS = /*__FROST_SELECTORS__*/ [];
		/** Attribute that arms the frosted texture (from src/theme.mjs). */
		const FROST_ATTRIBUTE = /*__FROST_ATTRIBUTE__*/ "data-dwa-frost";
		/** Dialogs that become frosted panels (from src/theme.mjs). */
		const PANEL_SELECTORS = /*__PANEL_SELECTORS__*/ [];
		/** Attribute that arms the frosted panel (from src/theme.mjs). */
		const PANEL_ATTRIBUTE = /*__PANEL_ATTRIBUTE__*/ "data-dwa-panel";
		/** Static-dialog fallback: the blur sits on the element itself. */
		const PANEL_FLAT_ATTRIBUTE = /*__PANEL_FLAT_ATTRIBUTE__*/ "data-dwa-panel-flat";
		/** Attribute that frosts the dim mask behind an open dialog. */
		const MASK_ATTRIBUTE = /*__MASK_ATTRIBUTE__*/ "data-dwa-mask";
		/** Attribute that clears a page's own fill, measured at runtime. */
		const PLATE_ATTRIBUTE = /*__PLATE_ATTRIBUTE__*/ "data-dwa-plate";
		/** Theme applied when the user has not chosen yet. */
		const DEFAULT_SKIN = /*__DEFAULT_SKIN__*/ "tokyo-night";
		/** Sentinel for "follow the shell's built-in appearance". */
		const NATIVE_SKIN = /*__NATIVE_SKIN__*/ "system";
		/** Monospace families for the font dropdowns (from src/theme.mjs). */
		const MONO_FONTS = /*__MONO_FONTS__*/ [];
		/** Probe catalog: bases × patched suffixes (from src/theme.mjs). */
		const MONO_FONT_BASES = /*__MONO_FONT_BASES__*/ [];
		const MONO_FONT_SUFFIXES = /*__MONO_FONT_SUFFIXES__*/ [];
		//#endregion

		//#region tokyo-night: configuration
		/** localStorage keys. */
		const THEME_KEY = "dsh-desktop-acrylic:theme";
		const FONT_KEY = "dsh-desktop-acrylic:font";
		const CODE_FONT_KEY = "dsh-desktop-acrylic:codeFont";
		const ACRYLIC_KEY = "dsh-desktop-acrylic:acrylic";
		/** Settings row identity. */
		const ROW_ID = "tokyo-night";
		const SETTINGS_NS = "settings.tokyo-night";
		/** Host route: durable state + status report. */
		const STATE_ROUTE = "/dark-acrylic/state";
		/** Host route: families actually installed on this machine. */
		const FONTS_ROUTE = "/dark-acrylic/fonts";
		/** Host route: persist the theme preference into the profile patch layer. */
		const PREFERENCE_ROUTE = "/dark-acrylic/preference";
		/** Boot-time re-assert delay (other theme plugins restore first). */
		const REASSERT_DELAY_MS = 800;
		/** Debounce for the click-driven safety check after user gestures. */
		const HEAL_DEBOUNCE_MS = 600;
		/**
		 * Delays for verifying a `system` theme/change against the patch layer
		 * before re-asserting (the shell applies its own stored preference
		 * *after* our plugin on every rebuild, so reacting instantly would both
		 * lose the fight and stomp a genuine native pick made moments earlier).
		 */
		const RESET_RECHECK_DELAYS = [1500, 3500];
		/** Debounce for status reports. */
		const REPORT_DEBOUNCE_MS = 300;
		/** Root attribute that arms the acrylic layer. */
		const ARM_ATTRIBUTE = "data-dwa-theme";
		/** Style element ids. */
		const CHROME_STYLE_ID = "dsh-desktop-acrylic-chrome";
		const FONT_STYLE_ID = "dsh-desktop-acrylic-font";
		//#endregion

		//#region tokyo-night: runtime probes
		/** Theme service handle, set in apply(). */
		let themeService = null;

		/** Current theme preference, or "" when unavailable. */
		function preferenceOf() {
			try {
				const snapshot = themeService === null ? null : themeService.getTheme();
				return snapshot !== null && typeof snapshot === "object" && typeof snapshot.preference === "string"
					? snapshot.preference
					: "";
			} catch {
				return "";
			}
		}

		/** Is one of our themes the active preference? */
		function isOursActive() {
			const preference = preferenceOf();
			return SKINS.some((skin) => skin.id === preference);
		}

		/** The OS colour scheme, used to resolve the shell's `system` preference. */
		const OS_DARK_QUERY = "(prefers-color-scheme: dark)";

		function osPrefersDark() {
			try {
				return window.matchMedia(OS_DARK_QUERY).matches === true;
			} catch {
				return false;
			}
		}

		/** Our skin for a colour scheme, or "" when we ship none. */
		function skinForScheme(scheme) {
			for (const skin of SKINS) {
				if (skin.colorScheme === scheme) return skin.id;
			}
			return "";
		}

		/**
		 * Map a shell preference onto one of our skins.
		 *
		 * 0.2.2 closed the preference to `light | dark | system` and persists it
		 * in the user settings document, so a registered third-party id is
		 * honoured live but never written back. The shell's own appearance
		 * control is therefore the durable store: whatever it resolves to decides
		 * which of our two palettes is on screen.
		 */
		function skinForPreference(value) {
			for (const skin of SKINS) {
				if (skin.id === value) return value;
			}
			if (value === "dark") return skinForScheme("dark");
			if (value === "light") return skinForScheme("light");
			if (value === "system") return skinForScheme(osPrefersDark() ? "dark" : "light");
			return "";
		}

		/** The shell settings namespace that owns the appearance preference. */
		const THEME_SETTINGS_NS = "ui-theme";

		/**
		 * Write the shell's own preference through its durable channel.
		 *
		 * 0.2.2 keeps `preference` in the user settings document and exposes it
		 * through `configForms`; `theme.setTheme('system')` cannot do it because
		 * `system` is not a registered theme id (registering it is refused). The
		 * older call stays as the fallback for a host without `configForms`.
		 */
		function setNativePreference(value) {
			try {
				const forms = typeof ctx.get === "function" ? ctx.get("configForms", false) : undefined;
				const form = forms !== null && typeof forms === "object" && typeof forms.get === "function" ? forms.get(THEME_SETTINGS_NS) : null;
				if (form !== null && typeof form === "object" && typeof form.set === "function") {
					form.set("preference", value);
					return true;
				}
			} catch {
				// configForms unavailable — fall through
			}
			try {
				ctx.theme.setTheme(value);
				return true;
			} catch {
				return false;
			}
		}

		/**
		 * The skin that should be active, or "" when the plugin must stand down.
		 *
		 * `system` in our own store is the user's explicit 默认 pick from our
		 * row; every other value is derived from the shell, because its
		 * preference is the only one that survives a restart.
		 */
		function desiredSkin() {
			if (readChosen() === NATIVE_SKIN) return "";
			const mapped = skinForPreference(preferenceOf());
			if (mapped !== "") return mapped;
			const stored = readChosen();
			return SKINS.some((skin) => skin.id === stored) ? stored : DEFAULT_SKIN;
		}


		/** What the browser actually resolved — proof the tokens took effect. */
		function readComputedSurfaces() {
			try {
				const style = window.getComputedStyle(document.body);
				// `canvas` is the fail-safe layer: the material field is painted on
				// body itself, so a transparent canvas here would mean the interface
				// has nothing behind it — the intermittent "fully transparent"
				// symptom. Reporting both values makes that state visible instead of
				// having to guess from a screenshot.
				return {
					bgBase: style.getPropertyValue("--dsw-alias-bg-base").trim(),
					sidebar: style.getPropertyValue("--dsw-specific-sidebar-fill").trim(),
					menuBlur: style.getPropertyValue("--dsw-menu-backdrop-filter").trim(),
					canvas: style.backgroundColor.trim(),
					canvasToken: style.getPropertyValue("--dwa-canvas-base").trim(),
					material: style.backgroundImage.indexOf("gradient") >= 0
				};
			} catch {
				return { bgBase: "", sidebar: "", menuBlur: "", canvas: "", canvasToken: "", material: false };
			}
		}
		//#endregion

		//#region tokyo-night: stylesheets
		const styleElements = { chrome: null, font: null };

		function mountStyle(slot, id, css) {
			if (typeof css !== "string" || css.length === 0) return;
			let element = styleElements[slot];
			// A previous instance of this module (client hot reload) may have left the
			// element in the head. Adopt it into the slot as well: without that the
			// slot stays null, `isChromeMounted()` reports `off` while the stylesheet
			// is very much applied, and `unmountStyle()` cannot take it back down.
			if (element === null) element = document.getElementById(id);
			if (element === null) {
				element = document.createElement("style");
				element.id = id;
			}
			styleElements[slot] = element;
			if (element.textContent !== css) element.textContent = css;
			if (!element.isConnected) document.head.appendChild(element);
		}

		function unmountStyle(slot) {
			const element = styleElements[slot];
			if (element !== null && element.isConnected) element.remove();
		}

		function isChromeMounted() {
			const element = styleElements.chrome;
			return element !== null && element.isConnected === true;
		}

		/**
		 * Sanitise a user-supplied font list into the override rule the shell's
		 * variables expect. `!important` is required: the runtime writes
		 * `--dsw-font-family` as a non-important inline property on <body>, and
		 * only an important declaration on that same element can outrank it.
		 *
		 * The fallback stack is spelled out instead of referencing
		 * `var(--dsw-font-family)`: a self-reference is a CSS cycle, which kills
		 * the variable and every `font:` shorthand that reads it.
		 */
		function buildFontCss(family, codeFamily) {
			const clean = typeof family === "string" ? family.replace(/[";{}]/g, "").trim() : "";
			if (clean.length === 0) return "";
			const code = typeof codeFamily === "string" ? codeFamily.replace(/[";{}]/g, "").trim() : "";
			const uiFallback = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
			const codeFallback = '"SF Mono", "JetBrains Mono", Consolas, "Liberation Mono", monospace';
			const stack = `${clean}, ${uiFallback}`;
			// 0.2.2 gave the shell its own font preference (`--dsh-font-family-text` /
			// `-code`), set only once the user picks one. Chaining it ahead of the skin
			// stack keeps the application setting alive under the theme instead of
			// overriding it with `!important`; while it is absent the fallback keeps the
			// picker's choice, so behaviour is unchanged.
			const lines = [`  --dsw-font-family: var(--dsh-font-family-text, ${clean}), ${uiFallback} !important;`];
			if (code.length > 0) lines.push(`  --ds-font-family-code: var(--dsh-font-family-code, ${code}), ${codeFallback} !important;`);
			// The card library does not read the shell's font variable. Every element
			// with a `tiny-` class takes `font-family: var(--tv-font-family)`, and that
			// variable is declared on the card root in the same id-scoped block as the
			// palette (Helvetica, Arial, PingFang…). So a body-level font stops at the
			// card boundary, and the card stack has to be declared on the card root.
			const cardFont = [
				`:root[${ARM_ATTRIBUTE}] [id^="dsh-genui-card-"]`,
				`:root[${ARM_ATTRIBUTE}] body .tiny-card`
			].join(",\n");
			return [
				`:root[${ARM_ATTRIBUTE}] body {\n${lines.join("\n")}\n}`,
				`${cardFont} {\n  --tv-font-family: ${stack} !important;\n}`
			].join("\n");
		}

		/** Number of containers currently carrying the blur layer. */
		let blurHostCount = 0;
		/** Number of containers carrying the imitation frost texture. */
		let frostCount = 0;
		/** Number of dialogs currently frosted as panels. */
		let panelsCount = 0;
		/** Number of page fills currently cleared (see armPagePlates). */
		let plateCount = 0;
		/** What the plate pass cleared, and what it refused to touch. */
		let plateTargets = [];
		let plateDebug = [];

		/** Number of dim masks currently frosted behind dialogs. */
		let maskCount = 0;
		/** How often the heal had to re-assert the theme or re-mount chrome. */
		let healsCount = 0;
		/** What the dialog pass frosted, for diagnostics (short list). */
		let maskTargets = [];
		let maskDebug = [];
		/** Mutation observer + debounce timer for late-mounted surfaces. */
		let frostObserver = null;
		let rearmTimer = null;
		/** Set by applyInner: debounced status report. */
		let reportRequest = null;
		/**
		 * The recovery net (module-scope wiring). `request` is the debounced
		 * heal assigned by applyInner; the observer and gesture listener are
		 * the two event-driven triggers that funnel into it.
		 */
		const recovery = { request: null, requestNow: null, observer: null, observerTimer: null, gestureHandler: null };
		/** What the dialog pass textured, for diagnostics (short list). */
		let frostTargets = [];
		/** Diagnostics: how many candidates matched, armed, or were skipped. */
		let blurHostStats = { matched: 0, armed: 0, skipped: 0 };
		/** Why each dialog was armed or skipped, for diagnostics (short list). */
		let panelDebug = [];
		/** Which catalog the font dropdowns use, and how many families it holds. */
		/** Result of the one system-font scan this page performs. */
		let systemFontCache = null;
		let fontSource = "builtin";
		let fontCount = 0;
		/** Outcome of the last preference-layer write ("written" / "unchanged" / "error" / "unavailable"). */
		let layerStatus = "unavailable";

		/**
		 * Arm the blur layer, element by element.
		 *
		 * A container only qualifies when it is **already positioned**: the layer
		 * is an absolutely positioned pseudo-element, and inside a static
		 * container it would escape to the nearest positioned ancestor, span the
		 * viewport and frost the whole interface — text included. That was the
		 * v0.3.0 / v0.3.3 regression, and this check is what rules it out.
		 *
		 * Containers never get `position` or `backdrop-filter` themselves: either
		 * one would make them a containing block for their absolutely or fixed
		 * positioned children, and the shell anchors its window controls (sidebar
		 * toggle, new-session button) exactly that way.
		 *
		 * The counts are reported so "no frost" can be traced to its cause:
		 * selectors that match nothing, versus containers that fail the guard.
		 */
		function armBlurHosts() {
			let matched = 0;
			let armed = 0;
			for (const selector of HOST_SELECTORS) {
				let nodes = [];
				try {
					nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
				} catch {
					nodes = [];
				}
				matched += nodes.length;
				for (const node of nodes) {
					let positioned = false;
					try {
						positioned = window.getComputedStyle(node).position !== "static";
					} catch {
						positioned = false;
					}
					if (positioned) {
						node.setAttribute(HOST_ATTRIBUTE, "");
						armed += 1;
					} else {
						node.removeAttribute(HOST_ATTRIBUTE);
					}
				}
			}
			blurHostCount = armed;
			blurHostStats = { matched, armed, skipped: matched - armed };
			return armed;
		}

		/** Drop every attribute we may have set (blur layer and frost texture). */
		function disarmBlurHosts() {
			try {
				const nodes = document.querySelectorAll(`[${HOST_ATTRIBUTE}], [${FROST_ATTRIBUTE}], [${PANEL_ATTRIBUTE}], [${PANEL_FLAT_ATTRIBUTE}], [${MASK_ATTRIBUTE}], [${PLATE_ATTRIBUTE}]`);
				for (const node of Array.prototype.slice.call(nodes)) {
					node.removeAttribute(HOST_ATTRIBUTE);
					node.removeAttribute(FROST_ATTRIBUTE);
					node.removeAttribute(PANEL_ATTRIBUTE);
					node.removeAttribute(PANEL_FLAT_ATTRIBUTE);
					node.removeAttribute(MASK_ATTRIBUTE);
					node.removeAttribute(PLATE_ATTRIBUTE);
				}
			} catch {
				// nothing to clean up
			}
			blurHostCount = 0;
			blurHostStats = { matched: 0, armed: 0, skipped: 0 };
			frostCount = 0;
			panelsCount = 0;
			plateCount = 0;
			plateTargets = [];
			plateDebug = [];
			panelDebug = [];
			frostTargets = [];
			maskCount = 0;
			maskTargets = [];
			maskDebug = [];
		}
		/**
		 * Arm the imitation frost.
		 *
		 * It needs no positioning and no filter: it is a `background-image` on the
		 * element itself, so it works on containers the blur layer has to refuse
		 * (the sidebar among them) without disturbing layout or stacking.
		 */
		function armFrostSurfaces() {
			let armed = 0;
			for (const selector of FROST_SELECTORS) {
				let nodes = [];
				try {
					nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
				} catch {
					nodes = [];
				}
				for (const node of nodes) {
					node.setAttribute(FROST_ATTRIBUTE, "");
					armed += 1;
				}
			}
			frostCount = armed;
			return armed;
		}

		/**
		 * Arm the imitation frost on the *insides of dialogs* — the settings
		 * window's own navigation column, for instance. Those panels do not exist
		 * when the plugin boots, so they are found heuristically: the smallest
		 * element inside a dialog that holds several stacked buttons, plus its
		 * parent column. Only one column per dialog is touched, and only with the
		 * 7~9% texture, so a wrong guess costs a faint sheen, nothing else.
		 */
		/**
		 * Turn dialogs into frosted panels: the surface runs at 25% transparency
		 * and carries a 30px backdrop blur.
		 *
		 * Two arming modes, because a dialog is not always positioned:
		 *
		 * - `positioned` (preferred): the blur lives on an absolutely positioned
		 *   `::before`, so nothing about the dialog's own box changes.
		 * - `flat` (fallback): the dialog is static, so the layer has no containing
		 *   block to live in. The blur then goes on the element itself — which makes
		 *   the dialog a containing block for every fixed/absolute descendant, so
		 *   it is skipped entirely when the dialog has any (a static dialog is never
		 *   itself a containing block, meaning those children are anchored to an
		 *   ancestor outside and would re-anchor into the dialog, clipped by it).
		 *
		 * The dialog's own `position` is never modified in either mode.
		 */
		function armDialogPanels() {
			let armed = 0;
			frostTargets = [];
			panelDebug = [];
			maskDebug = [];
			// Masks are re-detected below, so drop the ones armed by the previous pass.
			for (const node of maskTargets) {
				try {
					node.removeAttribute(MASK_ATTRIBUTE);
				} catch {
					// node gone
				}
			}
			maskTargets = [];
			maskCount = 0;
			let dialogs = [];
			try {
				dialogs = Array.prototype.slice.call(document.querySelectorAll(PANEL_SELECTORS.join(",")));
			} catch {
				dialogs = [];
			}
			if (dialogs.length === 0) {
				// Nothing matched: record what the DOM *does* look like, so a miss is
				// diagnosable instead of silent. Bounded to six nodes.
				const candidates = [];
				const interesting = (node) => {
					try {
						if (node === document.body || node === document.documentElement) return false;
						const rect = node.getBoundingClientRect();
						if (rect.width < window.innerWidth * 0.25 || rect.height < window.innerHeight * 0.25) return false;
						const style = window.getComputedStyle(node);
						if (style.display === "none" || style.visibility === "hidden") return false;
						const marker = node.getAttribute("aria-modal") === "true"
							|| node.hasAttribute("data-shortcut-modal")
							|| (typeof node.className === "string" && /(dialog|modal|overlay|mask|scrim)/i.test(node.className));
						return marker;
					} catch {
						return false;
					}
				};
				for (const node of Array.prototype.slice.call(document.body.querySelectorAll("*")).slice(0, 3000)) {
					if (candidates.length >= 6) break;
					if (!interesting(node)) continue;
					const rect = node.getBoundingClientRect();
					const role = node.getAttribute("role");
					candidates.push(
						`${describeNode(node)} ${Math.round(rect.width)}x${Math.round(rect.height)}` +
							(role === null ? "" : ` role=${role}`) +
							(node.getAttribute("aria-modal") === null ? "" : ` aria-modal=${node.getAttribute("aria-modal")}`)
					);
				}
				panelDebug.push(candidates.length === 0 ? "no-candidates" : `candidates: ${candidates.join(" | ")}`);
			}
			for (const dialog of dialogs) {
				let rect = null;
				let positioned = false;
				let anchoredDescendants = -1;
				try {
					rect = dialog.getBoundingClientRect();
					positioned = window.getComputedStyle(dialog).position !== "static";
					// A backdrop-filter on the element itself (the flat fallback)
					// makes it the containing block for EVERY fixed or absolute
					// descendant. Absolute children are the common case: buttons
					// and toolbars anchored to an outer wrapper re-anchor into the
					// dialog and get clipped by it — the "only half shows" bug.
					// (A static dialog is never itself a containing block, so any
					// absolute descendant here is anchored to an ancestor outside.)
					let anchored = 0;
					for (const node of Array.prototype.slice.call(dialog.querySelectorAll("*")).slice(0, 400)) {
						const position = window.getComputedStyle(node).position;
						if (position === "fixed" || position === "absolute") anchored += 1;
					}
					anchoredDescendants = anchored;
				} catch {
					// treat as unusable below
				}
				const size = rect === null ? "0x0" : `${Math.round(rect.width)}x${Math.round(rect.height)}`;
				if (rect === null || rect.width < 200 || rect.height < 140) {
					panelDebug.push(`${describeNode(dialog)} ${size} → skip(small)`);
					continue;
				}
				if (positioned) {
					dialog.removeAttribute(PANEL_FLAT_ATTRIBUTE);
					dialog.setAttribute(PANEL_ATTRIBUTE, "");
					armed += 1;
					recordFrostTarget(dialog);
					armDialogMask(dialog);
					panelDebug.push(`${describeNode(dialog)} ${size} → positioned`);
					continue;
				}
				if (anchoredDescendants !== 0) {
					dialog.removeAttribute(PANEL_ATTRIBUTE);
					dialog.removeAttribute(PANEL_FLAT_ATTRIBUTE);
					panelDebug.push(`${describeNode(dialog)} ${size} → skip(static, anchored=${anchoredDescendants})`);
					continue;
				}
				dialog.removeAttribute(PANEL_ATTRIBUTE);
				dialog.setAttribute(PANEL_FLAT_ATTRIBUTE, "");
				armed += 1;
				recordFrostTarget(dialog);
				armDialogMask(dialog);
				panelDebug.push(`${describeNode(dialog)} ${size} → flat`);
			}
			return armed;
		}

		/**
		 * Frost the dim mask behind an open dialog.
		 *
		 * The mask is the shell's own overlay — the element that darkens the page
		 * behind a modal. It is a viewport-sized leaf (the dialog itself is a
		 * sibling or a child of it), so a `backdrop-filter` on it only convolves
		 * the interface behind, which is exactly the acrylic effect we want when
		 * the settings window opens. It never gains `position` from us, and being
		 * viewport-sized, even a fixed dialog re-anchored into it (should the
		 * filter make the mask a containing block) keeps its on-screen geometry.
		 */
		function armDialogMask(dialog) {
			const mask = findDialogMask(dialog);
			if (mask === null) {
				maskDebug.push(`${describeNode(dialog)} → no-mask`);
				return;
			}
			mask.setAttribute(MASK_ATTRIBUTE, "");
			maskTargets.push(mask);
			maskCount += 1;
			maskDebug.push(`${describeNode(mask)} → mask`);
		}

		/**
		 * Locate the mask that owns `dialog`: the dialog's own fixed/absolute,
		 * viewport-covering parent, else the nearest such sibling (the one just
		 * before the dialog in DOM order wins — the shell paints its mask first).
		 */
		function findDialogMask(dialog) {
			try {
				const qualifies = (node) => {
					if (node === null || node === document.body || node === document.documentElement) return false;
					const style = window.getComputedStyle(node);
					if (style.position !== "fixed" && style.position !== "absolute") return false;
					const rect = node.getBoundingClientRect();
					return rect.width >= window.innerWidth * 0.5 && rect.height >= window.innerHeight * 0.5;
				};
				const parent = dialog.parentElement;
				if (parent === null) return null;
				// A sibling that calls itself a mask is the safest target: it is a
				// dedicated dim layer. Blurring the parent overlay instead would make
				// that overlay the containing block for the fixed-position panel.
				const looksLikeMask = (node) => {
					const cls = typeof node.className === "string" ? node.className.toLowerCase() : "";
					return cls.includes("mask") || cls.includes("backdrop") || cls.includes("scrim");
				};
				for (const sibling of Array.prototype.slice.call(parent.children)) {
					if (sibling !== dialog && looksLikeMask(sibling) && qualifies(sibling)) return sibling;
				}
				if (qualifies(parent)) return parent;
				let preceding = null;
				let following = null;
				let seen = false;
				for (const sibling of Array.prototype.slice.call(parent.children)) {
					if (sibling === dialog) {
						seen = true;
						continue;
					}
					if (!qualifies(sibling)) continue;
					if (seen) {
						if (following === null) following = sibling;
					} else {
						preceding = sibling;
					}
				}
				return preceding !== null ? preceding : following;
			} catch {
				return null;
			}
		}

		/** Short node label for diagnostics: `div.classname`. */
		function describeNode(node) {
			try {
				const tag = String(node.tagName || "?").toLowerCase();
				const cls = typeof node.className === "string" ? node.className.split(/\s+/)[0] || "" : "";
				return cls.length > 0 ? `${tag}.${cls}` : tag;
			} catch {
				return "?";
			}
		}

		/** Remember what was textured, for the status report (capped, short). */
		function recordFrostTarget(node) {
			if (frostTargets.length >= 8) return;
			try {
				const tag = String(node.tagName || "?").toLowerCase();
				const cls = typeof node.className === "string" ? node.className.split(/\s+/)[0] || "" : "";
				const entry = cls.length > 0 ? `${tag}.${cls}` : tag;
				if (!frostTargets.includes(entry)) frostTargets.push(entry);
			} catch {
				// ignore
			}
		}

		/** Watch for late-mounted surfaces (dialogs) and re-arm, debounced. */
		function startFrostObserver() {
			if (frostObserver !== null) return;
			try {
				frostObserver = new MutationObserver(() => scheduleRearm());
				frostObserver.observe(document.body, { childList: true, subtree: true });
			} catch {
				frostObserver = null;
			}
		}

		function stopFrostObserver() {
			if (frostObserver === null) return;
			try {
				frostObserver.disconnect();
			} catch {
				// already gone
			}
			frostObserver = null;
		}

		/**
		 * The recovery net.
		 *
		 * The shell composes its ui-theme config once per session and re-applies
		 * that snapshot on every client-tree rebuild (any settings change among
		 * them) *after* our plugin has run. When our theme was picked through
		 * this plugin, the shell's snapshot still says `system`, so every
		 * rebuild briefly resets the runtime preference. Writing the patch
		 * layer cannot prevent that — the running session never re-reads the
		 * file — so the net below answers the reset the moment it observably
		 * happens (verifyResetThenAct handles the theme/change-emitting case):
		 *
		 * - a DOM mutation observer — a rebuild always mutates the DOM; its
		 *   debounce coalesces bursts, then the heal runs immediately;
		 * - a pointerdown listener — covers resets that change nothing in the
		 *   DOM; its debounce lives in recovery.request.
		 *
		 * Both funnel through recoveryProbe: a cheap pre-check (one getTheme
		 * read) so the expensive heal only runs when the preference or chrome
		 * actually went missing. Everything is event-driven — zero idle work,
		 * no polling — and healsCount stays 0 in a healthy shell.
		 */
		function recoveryProbe(now) {
			const request = now === true ? recovery.requestNow : recovery.request;
			if (request === null) return;
			const chosen = readChosen();
			if (!SKINS.some((skin) => skin.id === chosen)) return;
			if (preferenceOf() === chosen && isChromeMounted()) return;
			request();
		}

		function recoveryStartObserver() {
			if (recovery.observer !== null) return;
			try {
				recovery.observer = new MutationObserver(() => {
					if (recovery.observerTimer !== null) clearTimeout(recovery.observerTimer);
					recovery.observerTimer = setTimeout(() => {
						recovery.observerTimer = null;
						// Already debounced here, so heal directly instead of
						// stacking the gesture debounce on top.
						recoveryProbe(true);
					}, 250);
				});
				recovery.observer.observe(document.documentElement, { childList: true, subtree: true });
			} catch {
				recovery.observer = null;
			}
		}

		function recoveryStopObserver() {
			if (recovery.observer === null) return;
			try {
				recovery.observer.disconnect();
			} catch {
				// already gone
			}
			recovery.observer = null;
			if (recovery.observerTimer !== null) {
				clearTimeout(recovery.observerTimer);
				recovery.observerTimer = null;
			}
		}

		function recoveryAttachGestures() {
			if (recovery.gestureHandler !== null) return;
			// The debounce lives in recovery.request (scheduleHealCheck), so the
			// handler itself stays a thin probe — identical timing to wiring
			// pointerdown straight to the debounced heal.
			recovery.gestureHandler = () => recoveryProbe();
			document.addEventListener("pointerdown", recovery.gestureHandler, { capture: true, passive: true });
		}

		function recoveryDetachGestures() {
			if (recovery.gestureHandler === null) return;
			document.removeEventListener("pointerdown", recovery.gestureHandler, { capture: true });
			recovery.gestureHandler = null;
		}

		function scheduleRearm() {
			if (rearmTimer !== null) clearTimeout(rearmTimer);
			rearmTimer = setTimeout(() => {
				rearmTimer = null;
				if (!ACRYLIC_ENABLED || !readAcrylic() || !isOursActive()) return;
				censusRevision += 1;
				armBlurHosts();
				frostCount = armFrostSurfaces();
				panelsCount = armDialogPanels();
				healCardPlates();
				armPagePlates();
				if (reportRequest !== null) reportRequest();
			}, 250);
		}

		/** Snapshot of what the card surfaces actually compute to. */
		/**
		 * The card token bridge is a list of names, and genui keeps adding
		 * layers of them (0.3.4 introduced `--tr-*` and moved the card plate to
		 * `--content-bg`). Rather than chase every rename forever, the bridge CSS
		 * carries the known names and this pass catches whatever is still opaque:
		 * it looks at what a card root and its `.tiny-card` actually compute to,
		 * and clears an opaque plate inline. Inline beats any stylesheet, so the
		 * cards stay background-less even if a future genui sets its own plate
		 * again without `!important`. Nodes are cheap to re-check at this cadence
		 * (at most a couple of dozen), and the count is reported so a regression
		 * is visible instead of silent.
		 */
		let plateHealsCount = 0;

		function colorAlpha(value) {
			if (typeof value !== "string" || value === "") return 0;
			const text = value.trim().toLowerCase();
			if (text === "transparent") return 0;
			const match = /^rgba?\(([^)]+)\)$/.exec(text);
			if (match === null) return 1; // a named or hex colour: treat as opaque
			const parts = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
			if (parts.length < 3 || parts.some((part) => !Number.isFinite(part))) return 0;
			return parts.length >= 4 && Number.isFinite(parts[3]) ? parts[3] : 1;
		}

		function healCardPlates() {
			if (!isOursActive()) return 0;
			let healed = 0;
			try {
				const nodes = document.querySelectorAll('[id^="dsh-genui-card-"]');
				for (const node of Array.prototype.slice.call(nodes, 0, 16)) {
					for (const target of [node, ...Array.prototype.slice.call(node.querySelectorAll(".tiny-card"), 0, 8)]) {
						const style = window.getComputedStyle(target);
						const plate = colorAlpha(style.backgroundColor) > 0.02;
						const shaded = style.boxShadow !== "" && style.boxShadow !== "none";
						if (!plate && !shaded) continue;
						if (plate) target.style.setProperty("background-color", "transparent", "important");
						if (shaded) target.style.setProperty("box-shadow", "none", "important");
						healed += 1;
					}
				}
			} catch {
				// a probe must never take the interface down with it
			}
			plateHealsCount += healed;
			return healed;
		}

		/**
		 * Clear a fill that is painted a second time.
		 *
		 * "Delete the background of the main column so it matches the near-white
		 * beside it" — then "the settings column is fixed, the sidebar is not" —
		 * and finally "up here there is still a colour difference" — are three
		 * reports about the same thing: a *second surface* on top of the one the
		 * skin already paints. Its owner cannot be named in advance. The settings
		 * page, the plugin page and the section hosting either of them all compute
		 * `transparent`, the sidebar's own root is a CSS-module hash, and the
		 * shell's page components paint the same token at a different depth — so
		 * three coats land where the theme meant one.
		 *
		 * So it is measured. Such a fill is the one box that is (a) far larger than
		 * anything a card is allowed to be, (b) painted with **our own ground
		 * colour** rather than some other surface, and (c) **edgeless** — no
		 * border, no radius, no shadow. A card is defined by exactly those edges,
		 * and a tint by its colour, which is what separates them without knowing
		 * either name. Colours are compared against the resolved tokens (see
		 * `GROUND_TOKENS`) rather than against an alpha number: no single threshold
		 * can separate a 0.32 column coat from a 0.34 page coat, and the token says
		 * exactly which is which.
		 *
		 * Both palettes scan every column, because both are now meant to be one
		 * continuous surface.
		 *
		 * The mark is an attribute (the stylesheet owns the rule, and the same
		 * `disarm` pass that drops every other mark drops this one), never an
		 * inline style, so a later re-run can unmark a box that stopped qualifying.
		 * The pass must read *through* its own rule — see the unmark-before-read.
		 * Both counts and refusals are reported: "the seam is still there" and "the
		 * pass refused the wrong box" have to look different.
		 */
		const PLATE_MIN_AREA = 0.3;
		/**
		 * A box this large *is* the ground, edges or not.
		 *
		 * The edge guard exists to spare cards, and a card is a partial box. A
		 * plugin page's pane can cover the whole column and still carry rounded
		 * corners — measured on the cost-meter settings page, where the refused
		 * candidate was `section._tabHost_… 100% edged` and the content area stayed
		 * one tone deeper than the panel around it. So edges only protect boxes
		 * that are *not* the full ground.
		 */
		const PLATE_FULL_AREA = 0.85;
		/** Inside a dialog, the content pane fills a panel, not the column. */
		const PLATE_DIALOG_FULL_AREA = 0.55;
		/**
		 * An opaque fill this solid is a ground substitute whatever its colour.
		 *
		 * Measured on the right sidebar: `div.lc-root 95% color(srgb 0.97451
		 * 0.978431 0.990196)` — an opaque near-white that no token comparison would
		 * ever match (it is not one of our surface rgba values), and the reason that
		 * column read lighter than the rest of the interface.
		 */
		const PLATE_OPAQUE_ALPHA = 0.95;
		/**
		 * Guards against a pathological tree; counted when it bites. Raised from
		 * 600 after the live report said `truncated 2` — two scopes were cut short,
		 * which is precisely how a culprit hides (the settings pane has a lot of
		 * nodes before its tab host in document order).
		 */
		const PLATE_SCOPE_LIMIT = 2000;

		/**
		 * The tokens a repeated coat is painted with.
		 *
		 * A second coat is always *our own* ground painted again — the column
		 * token (`specific-sidebar-fill`) or one of the layer tokens a page uses to
		 * build a surface. So the test is colour identity, not an alpha threshold.
		 * An alpha threshold cannot do this job: the dark palette's page coat is
		 * `bg-base` at 0.34 while its sidebar's own tone is 0.32, so no single
		 * number separates the two — the token does.
		 *
		 * `--dsw-specific-sidebar-fill` is included because both palettes are now
		 * meant to read as one surface: in the light palette it resolves to the
		 * very same rgba as `bg-base` anyway, and in the dark palette it is the
		 * sidebar's own tone, which used to be a deliberate one-step difference and
		 * was dropped when the same seam was reported on the dark title strip.
		 */
		const GROUND_TOKENS = [
			"--dsw-alias-bg-base",
			"--dsw-alias-bg-layer-1",
			"--dsw-alias-bg-layer-2",
			"--dsw-alias-bg-layer-3",
			"--dsw-specific-sidebar-fill"
		];

		/** `#rgb` / `#rrggbb` / `rgb…` / `rgba…` / `color(srgb …)` → channels, else null. */
		function parseColour(value) {
			if (typeof value !== "string") return null;
			const text = value.trim().toLowerCase();
			if (text === "" || text === "transparent" || text === "none") return null;
			const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text);
			if (hex !== null) {
				const raw = hex[1].length === 3 ? hex[1].replace(/./g, (character) => character + character) : hex[1];
				return {
					r: Number.parseInt(raw.slice(0, 2), 16),
					g: Number.parseInt(raw.slice(2, 4), 16),
					b: Number.parseInt(raw.slice(4, 6), 16),
					a: 1
				};
			}
			const srgb = /^color\(srgb\s+([^)/]+?)\s*(?:\/\s*([0-9.]+)\s*)?\)$/.exec(text);
			if (srgb !== null) {
				const parts = srgb[1].split(/[\s,]+/).map((part) => Number.parseFloat(part));
				if (parts.length < 3 || parts.some((part) => !Number.isFinite(part))) return null;
				return {
					r: parts[0] * 255,
					g: parts[1] * 255,
					b: parts[2] * 255,
					a: srgb[2] === undefined ? 1 : Number.parseFloat(srgb[2])
				};
			}
			const rgb = /^rgba?\(([^)]+)\)$/.exec(text);
			if (rgb === null) return null;
			const parts = rgb[1].split(/[\s,/]+/).filter((part) => part !== "").map((part) => Number.parseFloat(part));
			if (parts.length < 3 || parts.slice(0, 3).some((part) => !Number.isFinite(part))) return null;
			return { r: parts[0], g: parts[1], b: parts[2], a: parts.length >= 4 && Number.isFinite(parts[3]) ? parts[3] : 1 };
		}

		/** Same paint, within rounding: the browser serialises the same token identically. */
		function sameColour(left, right) {
			if (left === null || right === null) return false;
			return (
				Math.abs(left.r - right.r) <= 2 &&
				Math.abs(left.g - right.g) <= 2 &&
				Math.abs(left.b - right.b) <= 2 &&
				Math.abs(left.a - right.a) <= 0.03
			);
		}

		/** The ground tokens as the browser resolves them right now. */
		function groundFills() {
			const out = [];
			for (const scope of [document.body, document.documentElement]) {
				if (scope === null) continue;
				const style = window.getComputedStyle(scope);
				for (const name of GROUND_TOKENS) {
					const parsed = parseColour(style.getPropertyValue(name));
					if (parsed !== null && !out.some((known) => sameColour(known, parsed))) out.push(parsed);
				}
			}
			return out;
		}

		/** `tag.class` — a short readable handle for a measured node. */
		function plateHandle(node) {
			return `${node.tagName.toLowerCase()}.${String(node.getAttribute("class") || "").slice(0, 28)}`;
		}

		function armPagePlates() {
			if (!isOursActive()) return 0;
			const qualifying = [];
			const targets = [];
			const refused = [];
			let scopeCount = 0;
			let truncated = 0;
			try {
				const grounds = groundFills();
				if (grounds.length === 0) {
					plateCount = 0;
					plateTargets = [];
					plateDebug = ["no-ground-token"];
					return 0;
				}
				// Scanned one column at a time, never as the whole window: the area
				// guard only means something against the column the fill is pretending
				// to be. Every column is in scope in both palettes — including the
				// sidebar, whose own root paints the same ground again — because both
				// palettes now read as one surface (see `buildColumnCss`).
				const scopeSelectors = [
					'[class*="_sidebarCol"]',
					'[class*="_centerCol"]',
					'[class*="_rightbarCol"]',
					'[class*="_bottomRow"]',
					`[${PANEL_ATTRIBUTE}]`,
					`[${PANEL_FLAT_ATTRIBUTE}]`
				];
				// Scopes carry their own "this box is the ground" ratio: a column's
				// ground fills it, while a dialog's content pane fills only a panel —
				// measured on the settings window that is ~65%, not 85%.
				const scopes = [];
				const addScope = (node, fullRatio) => {
					if (node === null || node === undefined) return;
					if (scopes.some((entry) => entry.node === node)) return;
					scopes.push({ node, fullRatio });
				};
				for (const selector of scopeSelectors) {
					for (const node of Array.prototype.slice.call(document.querySelectorAll(selector), 0, 2)) {
						addScope(node, PLATE_FULL_AREA);
					}
				}
				// A dialog we never armed is still a place a page lives: the settings
				// window's content pane kept an extra coat because `armDialogPanels`
				// found no candidate (`panels: 0`, and the live census answered
				// `dialog: none` — the shell marks that window with none of the
				// ARIA/role attributes). So portals are found structurally instead:
				// anything portalled beside `#root`, plus the usual overlay-ish class
				// names, whichever is largest and at least a fifth of the viewport.
				try {
					const viewport = window.innerWidth * window.innerHeight;
					const candidates = document.querySelectorAll(
						'body > :not(#root), [role="dialog"], [aria-modal="true"], [data-shortcut-modal], ' +
							'[class*="_overlay"], [class*="_panel"], [class*="_dialog"], [class*="_modal"], [class*="_sheet"]'
					);
					let overlay = null;
					let overlayArea = 0;
					for (const node of Array.prototype.slice.call(candidates, 0, 60)) {
						const box = node.getBoundingClientRect();
						const area = box.width * box.height;
						if (!(viewport > 0) || area < viewport * 0.15 || area <= overlayArea) continue;
						overlay = node;
						overlayArea = area;
					}
					if (overlay !== null) {
						addScope(overlay, PLATE_DIALOG_FULL_AREA);
						let panel = null;
						let panelArea = 0;
						for (const child of Array.prototype.slice.call(overlay.children)) {
							const box = child.getBoundingClientRect();
							const area = box.width * box.height;
							if (area > panelArea) {
								panel = child;
								panelArea = area;
							}
						}
						addScope(panel, PLATE_DIALOG_FULL_AREA);
					}
				} catch {
					// a probe must never take the interface down with it
				}
				scopeCount = scopes.length;
				for (const entry of scopes) {
					const scope = entry.node;
					const fullRatio = entry.fullRatio;
					const scopeBox = scope.getBoundingClientRect();
					const scopeArea = scopeBox.width * scopeBox.height;
					if (!(scopeArea > 0)) continue;
					const scopeHandle = String(scope.getAttribute("class") || "").slice(0, 24);
					// Direct children first: the ground of a page is drawn by one of
					// them, and document order would otherwise let a long tree push it
					// past the cap (the live report said `truncated 2` before this).
					const seen = new Set();
					const nodes = [];
					for (const node of Array.prototype.slice.call(scope.children)) {
						seen.add(node);
						nodes.push(node);
					}
					for (const node of Array.prototype.slice.call(scope.querySelectorAll("*"))) {
						if (seen.has(node)) continue;
						seen.add(node);
						nodes.push(node);
					}
					if (nodes.length > PLATE_SCOPE_LIMIT) truncated += 1;
					for (const node of nodes.slice(0, PLATE_SCOPE_LIMIT)) {
						// Never our own painted surfaces: the panel fill and the mask are
						// the acrylic itself, and the host/frost marks carry their own rules.
						if (
							node.hasAttribute(HOST_ATTRIBUTE) ||
							node.hasAttribute(PANEL_ATTRIBUTE) ||
							node.hasAttribute(PANEL_FLAT_ATTRIBUTE) ||
							node.hasAttribute(MASK_ATTRIBUTE) ||
							node.hasAttribute(FROST_ATTRIBUTE)
						) {
							continue;
						}
						// Our own rule clears a marked box, so the measurement has to look
						// *through* it: unmark, read, and let the tail re-mark. Without
						// this the pass measures its own override, decides the box no
						// longer qualifies, unmarks it — and the next re-arm marks it
						// again, flipping the ground at the re-arm cadence. Removing and
						// re-adding inside one task means the browser paints once.
						if (node.hasAttribute(PLATE_ATTRIBUTE)) node.removeAttribute(PLATE_ATTRIBUTE);
						// Size first, style second: a repeated coat is one or two nodes, so
						// the style read stays on a handful of boxes however big the page
						// tree is (this runs on every mutation burst).
						const box = node.getBoundingClientRect();
						const area = box.width * box.height;
						if (area < scopeArea * PLATE_MIN_AREA) continue;
						const style = window.getComputedStyle(node);
						const fill = parseColour(style.backgroundColor);
						if (fill === null) continue;
						const groundFill = grounds.some((ground) => sameColour(fill, ground));
						const opaque = fill.a >= PLATE_OPAQUE_ALPHA;
						// Either our ground painted again, or an opaque replacement for it.
						if (!groundFill && !opaque) continue;
						// A card in this shell is defined by a **border or a shadow**
						// (`.card`, `.lc-card`, the settings cards all carry
						// `border: 0.5px solid …`); a plugin page's pane usually has only a
						// radius. So a radius alone must not veto a box, or a rounded
						// content pane stays one tone deeper than the panel around it —
						// which is exactly what the settings page reported.
						const bordered =
							Number.parseFloat(style.borderTopWidth) > 0 ||
							Number.parseFloat(style.borderLeftWidth) > 0 ||
							(style.boxShadow !== "" && style.boxShadow !== "none");
						// A sticky or fixed band is a bar that has to occlude what scrolls
						// under it, never the page ground.
						const band = style.position === "fixed" || style.position === "sticky";
						// A box that covers its scope is the ground whatever its edges.
						const full = area >= scopeArea * fullRatio;
						const percent = Math.round((area / scopeArea) * 100);
						// Only a border or a shadow vetoes, and only a *partial* box: radius
						// is a page pane's normal shape, so it must not protect a surface
						// that is the content ground. An opaque fill additionally has to be
						// the full ground — a partial opaque box is a card or an inner
						// panel, and clearing it would punch a hole.
						if (band || (bordered && !full) || (!groundFill && !full)) {
							if (refused.length < 5) {
								const why = band ? "band" : bordered ? "bordered" : "opaque-partial";
								refused.push(`${plateHandle(node)} ${percent}% ${why} @${scopeHandle}`);
							}
							continue;
						}
						qualifying.push(node);
						if (targets.length < 5) {
							targets.push(`${plateHandle(node)} ${percent}% ${style.backgroundColor} @${scopeHandle}`);
						}
					}
				}
			} catch {
				// a probe must never take the interface down with it
			}
			// Marks are reconciled even after a failed scan, so a throw cannot leave a
			// stale claim behind.
			try {
				for (const node of Array.prototype.slice.call(document.querySelectorAll(`[${PLATE_ATTRIBUTE}]`))) {
					if (!qualifying.includes(node)) node.removeAttribute(PLATE_ATTRIBUTE);
				}
				for (const node of qualifying) node.setAttribute(PLATE_ATTRIBUTE, "");
			} catch {
				// same rule as above
			}
			plateCount = qualifying.length;
			plateTargets = targets;
			plateDebug = scopeCount === 0 ? ["no-scope"] : refused;
			if (truncated > 0) plateDebug.push(`truncated ${truncated}`);
			return plateCount;
		}

		/**
		 * What paints each column, and what paints *behind* it?
		 *
		 * The plate pass reports what it cleared. When a reported seam survives
		 * that, the useful question changes: it is no longer "which box did we
		 * miss" but "what is the actual stack here". This census answers the second
		 * one for every column — the ancestor chain from `<body>` down (each
		 * element's computed background), then the biggest painters inside it. If a
		 * column's tone comes from an ancestor, the chain shows it; if from a
		 * descendant, the list shows it; if from neither, the difference is the
		 * material field itself and no amount of clearing will move it.
		 *
		 * Read-only, on the report cadence, and bounded (4 columns × 400 nodes).
		 */
		function contentCensus() {
			const rows = [];
			try {
				const describe = (label, scope) => {
					const box = scope.getBoundingClientRect();
					const area = box.width * box.height;
					if (!(area > 0)) {
						rows.push(`${label}: ${Math.round(box.width)}x${Math.round(box.height)}`);
						return;
					}
					const chain = [];
					for (let cursor = scope; cursor !== null && cursor !== document.body; cursor = cursor.parentElement) {
						const style = window.getComputedStyle(cursor);
						const alpha = colorAlpha(style.backgroundColor);
						const image = style.backgroundImage;
						const paints = alpha > 0.02 ? style.backgroundColor : image !== "" && image !== "none" ? "img" : "-";
						chain.unshift(`${plateHandle(cursor)}=${paints}`);
					}
					rows.push(`${label} ${Math.round(box.width)}x${Math.round(box.height)} chain: ${chain.join(" > ")}`);
					const found = [];
					for (const node of [scope, ...Array.prototype.slice.call(scope.querySelectorAll("*"), 0, 400)]) {
						const rect = node.getBoundingClientRect();
						const nodeArea = rect.width * rect.height;
						if (nodeArea < area * 0.05) continue;
						const style = window.getComputedStyle(node);
						if (colorAlpha(style.backgroundColor) <= 0.02) continue;
						// Edges are reported because they are the discriminator: a card
						// carries a border or a shadow, a page pane usually only a radius.
						const edge = `b${Number.parseFloat(style.borderTopWidth) || 0}/r${Number.parseFloat(style.borderRadius) || 0}${style.boxShadow !== "" && style.boxShadow !== "none" ? "/sh" : ""}`;
						found.push({
							area: nodeArea,
							text: `${plateHandle(node)} ${Math.round((nodeArea / area) * 100)}% ${style.backgroundColor} [${edge}]`
						});
					}
					found.sort((left, right) => right.area - left.area);
					rows.push(`${label} paints: ${found.length === 0 ? "none>=5%" : found.slice(0, 5).map((entry) => entry.text).join(" | ")}`);
				};
				for (const [label, selector] of [
					["sidebar", '[class*="_sidebarCol"]'],
					["center", '[class*="_centerCol"]'],
					["right", '[class*="_rightbarCol"]']
				]) {
					const scope = document.querySelector(selector);
					if (scope === null) rows.push(`${label}: none`);
					else describe(label, scope);
				}
				// A dialog is portalled beside the frame, so a settings page's tone
				// lives in its own chain rather than in a column.
				let dialog = null;
				let dialogArea = 0;
				for (const node of Array.prototype.slice.call(document.querySelectorAll('[role="dialog"], [aria-modal="true"], [data-shortcut-modal]'), 0, 20)) {
					const box = node.getBoundingClientRect();
					const area = box.width * box.height;
					if (area > dialogArea) {
						dialog = node;
						dialogArea = area;
					}
				}
				if (dialog === null) rows.push("dialog: none");
				else describe("dialog", dialog);
				// Everything portalled beside #root, whatever it is called: the shell
				// marks its settings window with none of the ARIA attributes, so this
				// line is what names it when the structural search still misses.
				const viewport = window.innerWidth * window.innerHeight;
				const portals = [];
				for (const node of Array.prototype.slice.call(document.body === null ? [] : document.body.children, 0, 8)) {
					if (node.id === "root") continue;
					const box = node.getBoundingClientRect();
					const area = box.width * box.height;
					if (!(viewport > 0) || area < viewport * 0.05) continue;
					const style = window.getComputedStyle(node);
					portals.push(`${plateHandle(node)} ${Math.round(box.width)}x${Math.round(box.height)} ${style.backgroundColor}`);
				}
				rows.push(`portals: ${portals.length === 0 ? "none>=5%viewport" : portals.join(" | ")}`);
			} catch (error) {
				rows.push(`census-error ${String(error && error.message ? error.message : error).slice(0, 80)}`);
			}
			return rows;
		}

		/**
		 * Who paints inside the topmost overlay?
		 *
		 * A translucent skin turns every stacked coat into a visible tone step, and
		 * the report is almost always "some element painted a surface its ancestor
		 * had already painted" — the plugin page's sticky header band was one. The
		 * culprit cannot be found by grepping the bundles: component class names are
		 * CSS-module hashes, and plugin stylesheets arrive minified or compressed.
		 * The live panel can be measured instead, so this census lists the biggest
		 * background painters inside the topmost large overlay, with the colour that
		 * was actually computed. A seam then gets attributed instead of guessed.
		 */
		let censusCache = [];
		let censusSignature = "";
		/**
		 * Bumped on every mutation burst. The signature below includes it, because
		 * the only thing a cached census keyed on the scope's class and area can
		 * guarantee is that the scope stayed put — not that its contents did.
		 */
		let censusRevision = 0;

		function overlayCensus() {
			try {
				const viewport = window.innerWidth * window.innerHeight;
				const size = `${window.innerWidth}x${window.innerHeight}`;
				if (!(viewport > 0)) return [`no-viewport ${size}`];
				let scope = null;
				let bestArea = 0;
				const candidates = document.querySelectorAll(
					'[role="dialog"], [aria-modal="true"], [data-shortcut-modal], [class*="_panel"], [class*="_overlay"]'
				);
				for (const node of Array.prototype.slice.call(candidates, 0, 60)) {
					const box = node.getBoundingClientRect();
					const area = box.width * box.height;
					if (area < viewport * 0.2 || area <= bestArea) continue;
					scope = node;
					bestArea = area;
				}
				if (scope === null) return [`no-scope candidates=${candidates.length} viewport=${size}`];
				const label = `${scope.tagName.toLowerCase()}.${String(scope.getAttribute("class") || "").slice(0, 40)} ${Math.round((bestArea / viewport) * 100)}%`
				const signature = `${label}|${censusRevision}`;
				if (signature === censusSignature) return censusCache;
				const rows = [];
				for (const node of Array.prototype.slice.call(scope.querySelectorAll("*"), 0, 1500)) {
					const style = window.getComputedStyle(node);
					const colour = style.backgroundColor;
					const image = style.backgroundImage;
					const painted =
						(colour !== "" && colour !== "rgba(0, 0, 0, 0)" && colour !== "transparent") ||
						(image !== "" && image !== "none" && image.indexOf("gradient") >= 0);
					if (!painted) continue;
					const box = node.getBoundingClientRect();
					const area = box.width * box.height;
					if (area < viewport * 0.02) continue;
					const classes = String(node.getAttribute("class") || "").slice(0, 40);
					rows.push({
						area,
						text: `${node.tagName.toLowerCase()}.${classes} ${Math.round((area / viewport) * 100)}% ${colour}`
					});
				}
				rows.sort((a, b) => b.area - a.area);
				censusCache = [`scope=${label}`, ...rows.slice(0, 7).map((row) => row.text)];
				if (rows.length === 0) censusCache.push(`none-painted>=2% nodes=${scope.querySelectorAll("*").length}`);
				censusSignature = signature;
				return censusCache;
			} catch (error) {
				return [`census-error ${String(error && error.message ? error.message : error).slice(0, 80)}`];
			}
		}

		/**
		 * What paints the window's own columns?
		 *
		 * "The main column and the left sidebar look different" can mean two very
		 * different things: two translucent coats stacked (a hard seam), or the
		 * material field's own horizontal wash (a gradient, no seam). They are
		 * indistinguishable in a screenshot, and opposite fixes follow from them, so
		 * the columns are reported with the background each one actually computes.
		 */
		function frameCensus() {
			try {
				const rows = [];
				const describe = (label, node) => {
					if (node === null) return;
					const style = window.getComputedStyle(node);
					const box = node.getBoundingClientRect();
					const image = style.backgroundImage;
					const paints = image !== "" && image !== "none" ? (image.indexOf("gradient") >= 0 ? "gradient" : "image") : "none";
					rows.push(
						`${label} ${Math.round(box.width)}x${Math.round(box.height)} bg=${style.backgroundColor} img=${paints}`
					);
				};
				describe(
					"body",
					document.body
				);
				describe("frame", document.querySelector('[class*="_frame"]'));
				describe("sidebar", document.querySelector('[class*="_sidebarCol"]'));
				describe("center", document.querySelector('[class*="_centerCol"]'));
				describe("bottom", document.querySelector('[class*="_bottomRow"]'));
				const seats = document.querySelectorAll('[class*="_composerSeat"]');
				rows.push(`seatNodes=${seats.length}`);
				for (const seat of seats) {
					const style = window.getComputedStyle(seat);
					const box = seat.getBoundingClientRect();
					const phaseOwner = seat.closest('[data-phase]');
					rows.push(
						`seat ${plateHandle(seat)} rect=${Math.round(box.left)},${Math.round(box.top)} ${Math.round(box.width)}x${Math.round(box.height)} bg=${style.backgroundColor} img=${style.backgroundImage.slice(0, 120).replace(/\s+/g, " ")} phase=${phaseOwner === null ? "-" : phaseOwner.getAttribute("data-phase")}`
					);
				}
				return rows;
			} catch {
				return [];
			}
		}

		/**
		 * Diagnostics are cheap but not free: probeCardRules walks every rule of
		 * every stylesheet, and report() runs on every mutation-triggered rearm. The
		 * result only changes when the DOM structure changes, so it is memoised for
		 * the life of the page.
		 */
		let cardProbeCache = null;
		let cardRuleCache = null;

		function probeCardSurfaces() {
			if (cardProbeCache !== null) return cardProbeCache;
			const out = [];
			try {
				const nodes = document.querySelectorAll(
					".tiny-card, [class*='tiny-card'], [class*='card'][role], [data-slot*='card']"
				);
				for (const node of Array.prototype.slice.call(nodes, 0, 4)) {
					const style = window.getComputedStyle(node);
					const root = node.getRootNode();
					const shadow = root instanceof ShadowRoot;
					let inlineOwner = "-";
					for (let cursor = node; cursor !== null; cursor = cursor.parentElement) {
						if (cursor.style && cursor.style.getPropertyValue("--tv-color-bg") !== "") {
							inlineOwner = cursor === document.body ? "body" : cursor.tagName.toLowerCase();
							break;
						}
					}
					const cls = typeof node.className === "string" ? node.className.split(/\s+/).slice(0, 2).join(".") : "?";
					// genui 0.3.4 paints the card from `--content-bg`, which chains to
					// the new `--tr-*` layer rather than the `--tv-*` one, so both are
					// reported. `bubble` is the element that actually shows the plate.
					const chain = ["--content-bg", "--tr-container-bg-default", "--tr-text-primary"]
						.map((name) => {
							const value = style.getPropertyValue(name).trim();
							return `${name.slice(2)}=${value === "" ? "-" : value}`;
						})
						.join(" ");
					const bubble = node.querySelector(".tr-bubble");
					const bubbleBg = bubble === null ? "-" : window.getComputedStyle(bubble).backgroundColor;
					out.push(
						`${cls} bg=${style.backgroundColor} tvbg=${style.getPropertyValue("--tv-color-bg").trim()} ${chain} bubble=${bubbleBg} shadow=${shadow} owner=${inlineOwner}`
					);
				}
			} catch {
				// diagnostics only
			}
			cardProbeCache = out;
			return out;
		}


		/**
		 * Which rules set a custom property on this node?
		 *
		 * `owner=body` in the earlier probe only proved that no *inline* declaration
		 * sits between body and the card, so a stylesheet rule on an ancestor must be
		 * winning. This walks every accessible stylesheet (including constructable
		 * sheets adopted by the document) and reports the selectors that both match
		 * the node and declare `--tv-color-bg`.
		 */
		function probeCardRules() {
			if (cardRuleCache !== null) return cardRuleCache;
			const out = [];
			try {
				const card = document.querySelector(".tiny-card, [class*='tiny-card']");
				if (card === null) return ["no-card"];
				// Both layers are reported: the v1 `--tv-*` palette is still there,
				// but 0.3.4's card shell paints from `--content-bg`.
				const properties = ["--tv-color-bg", "--content-bg"];
				const sheets = [];
				for (const sheet of Array.prototype.slice.call(document.styleSheets)) sheets.push(sheet);
				const adopted = document.adoptedStyleSheets;
				if (adopted !== undefined) for (const sheet of Array.prototype.slice.call(adopted)) sheets.push(sheet);
				for (const sheet of sheets) {
					let rules = null;
					try {
						rules = sheet.cssRules;
					} catch {
						continue; // cross-origin sheet
					}
					if (rules === null) continue;
					for (const rule of Array.prototype.slice.call(rules)) {
						const selector = rule.selectorText;
						if (selector === undefined || rule.style === undefined) continue;
						for (const property of properties) {
							if (rule.style.getPropertyValue(property) === "") continue;
							let matches = false;
							try {
								matches = card.matches(selector);
							} catch {
								matches = false;
							}
							out.push(
								`${matches ? "MATCH" : "outer"} ${selector.slice(0, 90)} ${property}=${rule.style.getPropertyValue(property).trim()}`
							);
							if (out.length >= 8) return out;
						}
					}
				}
				if (out.length === 0) out.push("no-rule-found");
			} catch {
				out.push("probe-error");
			}
			cardRuleCache = out;
			return out;
		}

		function syncChrome(active) {
			const root = document.documentElement;
			if (active) {
				root.setAttribute(ARM_ATTRIBUTE, "");
				// Re-anchor the recovery observer: a tree rebuild may have replaced
				// the root element, which would leave the old observer silently
				// dead on a detached node.
				recoveryStopObserver();
				recoveryStartObserver();
				if (ACRYLIC_ENABLED && readAcrylic()) {
					mountStyle("chrome", CHROME_STYLE_ID, `${BASE_CSS}\n${CHROME_CSS}`);
					armBlurHosts();
					frostCount = armFrostSurfaces();
					panelsCount = armDialogPanels();
					startFrostObserver();
					healCardPlates();
					armPagePlates();
				} else {
					disarmBlurHosts();
					stopFrostObserver();
					mountStyle("chrome", CHROME_STYLE_ID, BASE_CSS);
				}
			} else {
				root.removeAttribute(ARM_ATTRIBUTE);
				disarmBlurHosts();
				stopFrostObserver();
				recoveryStopObserver();
				unmountStyle("chrome");
			}
		}

		/** The font override is rebuilt whenever the user edits it. */
		function syncFont(font, codeFont, active) {
			const css = buildFontCss(font, codeFont);
			if (active && css.length > 0) mountStyle("font", FONT_STYLE_ID, css);
			else unmountStyle("font");
		}
		//#endregion

		//#region tokyo-night: durable state + status channel
		const durable = { chosen: null, font: null, codeFont: null, acrylic: null };
		const INSTANCE_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

		/**
		 * Which of `candidates` this machine actually has.
		 *
		 * Chromium will not enumerate installed fonts, but it does report a
		 * different metrics result for a family that exists than for one that
		 * silently fell through to the fallback — measured against three
		 * fallbacks so a family that merely matches one of them is not accepted.
		 */
		function detectLocalFonts(candidates) {
			let ctx = null;
			try {
				ctx = document.createElement("canvas").getContext("2d");
			} catch {
				ctx = null;
			}
			if (ctx === null) return [];
			const probe = "mmmmmmmmmmlliWWWW";
			const fallbacks = ["monospace", "serif", "sans-serif"];
			const baseline = fallbacks.map((fallback) => {
				ctx.font = `72px ${fallback}`;
				return ctx.measureText(probe).width;
			});
			const available = [];
			for (const family of candidates) {
				for (let i = 0; i < fallbacks.length; i += 1) {
					ctx.font = `72px "${family}", ${fallbacks[i]}`;
					if (ctx.measureText(probe).width !== baseline[i]) {
						available.push(family);
						break;
					}
				}
			}
			return available;
		}

		/**
		 * Families installed on this machine.
		 *
		 * Two independent sources, because neither is sufficient alone:
		 *
		 * 1. Renderer probing (always available): the candidate bases crossed with
		 *    the Nerd Font / Powerline suffixes, so patched builds are found under
		 *    their real names. It can only find names it knows about.
		 * 2. The host scan (when the running app exposes the route): it reads the
		 *    font directories and classifies by `post.isFixedPitch`, so it finds
		 *    faces the catalog never guessed — including CJK monospace families.
		 *
		 * The union is used; a missing host route simply means a shorter list.
		 */
		async function loadSystemFonts() {
			if (systemFontCache !== null) return systemFontCache;
			const candidates = [];
			for (const base of MONO_FONT_BASES) {
				for (const suffix of MONO_FONT_SUFFIXES) candidates.push(`${base}${suffix}`);
			}
			const probed = detectLocalFonts(candidates);
			let hosted = [];
			try {
				const response = await fetch(FONTS_ROUTE);
				if (response.ok) {
					const payload = await response.json();
					if (payload !== null && typeof payload === "object") {
						const monospace = Array.isArray(payload.monospace) ? payload.monospace : [];
						const all = Array.isArray(payload.all) ? payload.all : [];
						const patched = all.filter((family) => /nerd|\bnf\b|\bpl\b|powerline|glyph/i.test(String(family)));
						hosted = monospace.concat(patched);
					}
				}
			} catch {
				hosted = [];
			}
			const merged = Array.from(
				new Set(probed.concat(hosted).map((f) => String(f).trim()).filter(Boolean))
			);
			if (merged.length === 0) {
				systemFontCache = null;
				return null;
			}
			fontSource = hosted.length > 0 ? (probed.length > 0 ? "host+probe" : "host") : "probe";
			fontCount = merged.length;
			// Code-style faces first: CJK fonts also report fixed pitch and would
			// otherwise crowd out the ones a developer actually wants.
			const codeish = /code|mono|console|cascadia|jetbrains|fira|hack|inconsolata|menlo|courier|source|plex|roboto|ubuntu|dejavu|liberation|sarasa|maple|lxgw|terminus|iosevka/i;
			systemFontCache = merged.sort((a, b) => {
				const aCode = codeish.test(a) ? 0 : 1;
				const bCode = codeish.test(b) ? 0 : 1;
				return aCode === bCode ? a.localeCompare(b) : aCode - bCode;
			});
			return systemFontCache;
		}

		/** Whether the blur layer is wanted: durable file → localStorage → on. */
		function readAcrylic() {
			if (typeof durable.acrylic === "boolean") return durable.acrylic;
			try {
				const stored = window.localStorage.getItem(ACRYLIC_KEY);
				if (stored === "0") return false;
				if (stored === "1") return true;
			} catch {
				// storage unavailable
			}
			return true;
		}

		/** Chosen theme id: durable file → localStorage → null (not chosen yet). */
		function readChosen() {
			if (typeof durable.chosen === "string") return durable.chosen;
			try {
				const stored = window.localStorage.getItem(THEME_KEY);
				if (typeof stored === "string" && stored.length > 0) return stored;
			} catch {
				// storage unavailable
			}
			return null;
		}

		function readFont(kind) {
			const key = kind === "code" ? "codeFont" : "font";
			const localKey = kind === "code" ? CODE_FONT_KEY : FONT_KEY;
			if (typeof durable[key] === "string") return durable[key];
			try {
				const stored = window.localStorage.getItem(localKey);
				if (typeof stored === "string") return stored;
			} catch {
				// storage unavailable
			}
			return "";
		}

		function writeLocal(key, value) {
			try {
				if (typeof value === "string" && value.length > 0) window.localStorage.setItem(key, value);
				else window.localStorage.removeItem(key);
			} catch {
				// storage unavailable — the durable layer still carries it
			}
		}

		/** Persist fields locally, then mirror the whole state to the host. */
		function persist(patch) {
			Object.assign(durable, patch);
			if (Object.prototype.hasOwnProperty.call(patch, "chosen")) writeLocal(THEME_KEY, patch.chosen);
			if (Object.prototype.hasOwnProperty.call(patch, "font")) writeLocal(FONT_KEY, patch.font);
			if (Object.prototype.hasOwnProperty.call(patch, "codeFont")) writeLocal(CODE_FONT_KEY, patch.codeFont);
			if (Object.prototype.hasOwnProperty.call(patch, "acrylic")) writeLocal(ACRYLIC_KEY, patch.acrylic ? "1" : "0");
			void report();
		}

		/** Read the durable state from the host (also our own status ledger). */
		async function hydrate() {
			try {
				const response = await fetch(STATE_ROUTE);
				if (!response.ok) return;
				const state = await response.json();
				if (state === null || typeof state !== "object") return;
				if (typeof state.chosen === "string") durable.chosen = state.chosen;
				if (typeof state.font === "string") durable.font = state.font;
				if (typeof state.codeFont === "string") durable.codeFont = state.codeFont;
				if (typeof state.acrylic === "boolean") durable.acrylic = state.acrylic;
			} catch {
				// route absent — browser flags remain authoritative
			}
			// The patch layer is the last place a skin can survive a lost state
			// file, so read it back: a wiped profile still boots into the skin
			// instead of the shell's built-in palette.
			try {
				const response = await fetch(PREFERENCE_ROUTE);
				if (!response.ok) return;
				const payload = await response.json();
				const values = payload !== null && typeof payload === "object" && Array.isArray(payload.values) ? payload.values : [];
				const recorded = values.find((value) => typeof value === "string" && SKINS.some((skin) => skin.id === value));
				if (typeof recorded === "string" && (typeof durable.chosen !== "string" || durable.chosen.length === 0)) {
					durable.chosen = recorded;
				}
			} catch {
				// layer unreadable — the stored flags still stand
			}
		}

		/**
		 * Persist the skin into the profile patch layer, under our own loader
		 * entry (see the host half). The shell's `ui-theme.preference` is a
		 * closed enum since 0.2.2 and silently drops a third-party id, so the
		 * skin cannot live there; our entry has no schema and the composed tree
		 * replays it on every re-initialization. A later native choice is not
		 * overwritten — it stands this record down through `desiredSkin()`.
		 * Fire-and-forget: the outcome lands in `layerStatus` for diagnostics.
		 */
		function writeLayerPreference(value) {
			layerStatus = "pending";
			void fetch(PREFERENCE_ROUTE, {
				method: "PUT",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ preference: value })
			})
				.then((response) => (response.ok ? response.json() : null))
				.then((payload) => {
					layerStatus =
						payload !== null && typeof payload === "object" && payload.ok === true
							? Array.isArray(payload.changed) && payload.changed.length > 0
								? "written"
								: "unchanged"
							: "error";
				})
				.catch(() => {
					layerStatus = "unavailable";
				});
		}

		/**
		 * What a card root actually resolves its font to.
		 *
		 * The card library paints `font-family: var(--tv-font-family)` on every
		 * element carrying a `tiny-` class, so the whole card follows that single
		 * variable. Reading it back — the variable as won on the card root, plus the
		 * computed family of one child — is what tells a bridged token apart from one
		 * that lost the cascade: if the token says "(unset)" the library's own
		 * Helvetica is still in charge, and the font override never reached the card.
		 */
		function probeCardFont() {
			try {
				const card = document.querySelector('[id^="dsh-genui-card-"]');
				if (card === null) return "no-card";
				const token = window.getComputedStyle(card).getPropertyValue("--tv-font-family").trim();
				const leaf = card.querySelector("[class*='tiny-']") || card;
				const family = window.getComputedStyle(leaf).fontFamily;
				return `${token === "" ? "(unset)" : token} => ${family}`;
			} catch {
				return "probe-failed";
			}
		}

		/**
		 * The state file is shared by every renderer, so read it before writing.
		 *
		 * The main window and the settings window are separate documents that both
		 * report here, and the store keeps one report — the last one wins. The only
		 * report that can explain a seam is the one taken with the dialog open, and
		 * the main window would overwrite it a moment later. Checking first costs one
		 * localhost GET and keeps the useful report readable.
		 */
		async function readRemoteState() {
			try {
				const response = await fetch(STATE_ROUTE, { headers: { accept: "application/json" } });
				if (!response || response.ok !== true) return null;
				const value = await response.json();
				return value !== null && typeof value === "object" ? value : null;
			} catch {
				return null;
			}
		}

		/** How long a dialog report may stay in the file against a panel-less writer. */
		const PANEL_REPORT_GRACE_MS = 120000;

		/**
		 * Should this panel-less report stand down?
		 *
		 * True only when the file currently holds another instance's report taken
		 * with a dialog open, and it is fresh enough to still describe the screen.
		 * The window closes on its own: once the dialog report ages past the grace
		 * period, ordinary reports resume even if that instance never writes again.
		 */
		function preferPreviousReport(previous, panels, now) {
			if (panels > 0) return false;
			if (previous === null || typeof previous !== "object") return false;
			if (previous.instance === INSTANCE_ID) return false;
			if (!(typeof previous.panels === "number" && previous.panels > 0)) return false;
			const at = Date.parse(String(previous.at || ""));
			if (!Number.isFinite(at)) return false;
			return now - at < PANEL_REPORT_GRACE_MS;
		}

		/** Push a status snapshot; diagnostics only, never throws. */
		async function report() {
			try {
				const surfaceProbe = probeCardSurfaces();
				const cardRules = probeCardRules();
				if (preferPreviousReport(await readRemoteState(), panelsCount, Date.now())) return;
				await fetch(STATE_ROUTE, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						// 3 added `build`: the identity of the bundle that is actually
						// running. Without it there is no way to tell "the reload did
						// not take" from "the change did not work".
						version: 3,
						build: BUNDLE_TAG,
						plugin: "tokyo-night-theme",
						themes: SKINS.map((skin) => skin.id),
						chosen: readChosen(),
						acrylic: readAcrylic(),
						font: readFont("font"),
						codeFont: readFont("code"),
						preference: preferenceOf(),
						chrome: isChromeMounted(),
						hosts: blurHostCount,
						hostStats: blurHostStats,
						frost: frostCount,
						panels: panelsCount,
						panelDebug: panelDebug.slice(0, 4),
						surfaceProbe,
						cardRules,
						census: overlayCensus(),
						content: contentCensus(),
						frame: frameCensus(),
						cardFont: probeCardFont(),
						masks: maskCount,
						maskDebug: maskDebug.slice(0, 4),
						heals: healsCount,
						plateHeals: plateHealsCount,
						pagePlates: plateCount,
						pagePlateTargets: plateTargets.slice(0, 4),
						pagePlateDebug: plateDebug.slice(0, 4),
						layer: layerStatus,
						fontSource: fontSource,
						fontCount: fontCount,
						frostTargets: frostTargets.slice(0, 6),
						computed: readComputedSurfaces(),
						instance: INSTANCE_ID,
						at: new Date().toISOString()
					})
				});
			} catch {
				// route absent — in-app diagnostics only
			}
		}
		//#endregion

		//#region tokyo-night: settings row
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"row.title": "Tokyo Night 主题",
			"row.description": "Tokyo Night 的暗色与亮色两套主题；图标随主题色走，下面可选全局字体。",
			"row.theme": "主题",
			"row.themeNight": "暗色",
			"row.themeDay": "亮色",
			"row.themeNative": "默认",
			"row.acrylic": "亚克力",
			"row.acrylicOn": "模糊已开",
			"row.acrylicOff": "模糊已关",
			"row.font": "界面字体",
			"row.fontDefault": "跟随默认（系统字体）",
			"row.codeFont": "代码字体",
			"row.fontMonoHint": "下拉仅列出本机可用的等宽字体",
			"row.fontSearch": "搜索字体…",
			"row.clear": "恢复默认",
			"row.diagnostics": "诊断"
		};

		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"row.title": "Tokyo Night theme",
			"row.description": "Tokyo Night dark and light themes; icons follow the palette. Global font options below.",
			"row.theme": "Theme",
			"row.themeNight": "Dark",
			"row.themeDay": "Light",
			"row.themeNative": "Default",
			"row.acrylic": "Acrylic",
			"row.acrylicOn": "blur on",
			"row.acrylicOff": "blur off",
			"row.font": "UI font",
			"row.fontDefault": "Follow the default (system) stack",
			"row.codeFont": "Code font",
			"row.fontMonoHint": "Only monospace families installed on this machine",
			"row.fontSearch": "Search fonts…",
			"row.clear": "Reset",
			"row.diagnostics": "Diagnostics"
		};

		const rowStyles = {
			group: {
				borderBottom: "1px solid var(--dsw-alias-border-l2)",
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				padding: "16px 0"
			},
			title: { color: "var(--dsw-alias-label-primary)", fontSize: "14px", lineHeight: "22px" },
			description: { color: "var(--dsw-alias-label-tertiary)", fontSize: "12px", lineHeight: "18px" },
			buttonRow: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },
			button: {
				border: "1px solid var(--dsw-alias-border-l2)",
				borderRadius: "6px",
				background: "transparent",
				color: "var(--dsw-alias-label-secondary)",
				cursor: "pointer",
				font: "inherit",
				fontSize: "12px",
				lineHeight: "18px",
				padding: "3px 12px"
			},
			buttonActive: {
				borderColor: "var(--dsw-alias-brand-primary)",
				background: "var(--dsw-alias-interactive-bg-hover-accent)",
				color: "var(--dsw-alias-label-primary)"
			},

			/** The picker's closed state: a button that looks like a field. */
			select: {
				border: "1px solid var(--dsw-alias-border-l2)",
				borderRadius: "6px",
				// A form field must not be a transparent hole: it gets the same
				// solved surface other inputs use, so its own text is readable
				// even before the panel behind it is considered.
				background: "var(--dsw-specific-input-major)",
				color: "var(--dsw-alias-label-primary)",
				font: "inherit",
				fontSize: "12px",
				lineHeight: "18px",
				padding: "3px 8px",
				minWidth: "200px",
				flex: "1"
			},
			/** Wrapper for the custom picker: anchors the fixed-position list. */
			pickerWrap: { position: "relative", flex: "1", minWidth: "200px" },
			list: {
				position: "fixed",
				zIndex: 9999,
				maxHeight: "320px",
				overflowY: "auto",
				background: "var(--dwa-menu-solid, #1a1b26)",
				color: "var(--dsw-alias-label-primary)",
				border: "1px solid var(--dsw-alias-border-l2)",
				borderRadius: "6px",
				boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
				padding: "4px 0"
			},
			search: {
				width: "100%",
				boxSizing: "border-box",
				border: "none",
				borderBottom: "1px solid var(--dsw-alias-border-l2)",
				// Sits inside the opaque picker list, but it still gets a surface
				// of its own rather than being a transparent hole.
				background: "var(--dsw-alias-bg-layer-1)",
				color: "var(--dsw-alias-label-primary)",
				font: "inherit",
				fontSize: "12px",
				padding: "6px 10px",
				outline: "none"
			},
			item: {
				padding: "5px 10px",
				fontSize: "12px",
				lineHeight: "18px",
				cursor: "pointer",
				whiteSpace: "nowrap",
				overflow: "hidden",
				textOverflow: "ellipsis"
			},
			itemActive: {
				background: "var(--dsw-alias-interactive-bg-hover-accent)",
				color: "var(--dsw-alias-label-primary)"
			},
			label: { color: "var(--dsw-alias-label-secondary)", fontSize: "12px", lineHeight: "22px", minWidth: "60px" },
			diagnostics: {
				color: "var(--dsw-alias-label-caption)",
				fontFamily: "var(--ds-font-family-code)",
				fontSize: "11px",
				lineHeight: "18px"
			}
		};

		/**
		 * Settings row. Contract (verified against the shell's own rows): props
		 * carry `t` from the `locale` option, `useStore` from the `store` option,
		 * and whatever `inject(actions)` returned.
		 */
		/**
		 * Searchable font picker.
		 *
		 * A native `<select>` cannot do this job: its popup is an OS-level surface
		 * that ignores our colours, cannot be given a height, and does not respond
		 * to the wheel inside the app. This one is ordinary DOM — a fixed-position
		 * scroll container (`max-height` + `overflow-y: auto`), so wheel scrolling
		 * and keyboard dismissal behave normally, and it can be search-filtered
		 * because a machine with many installed fonts easily has 100+ entries.
		 */
		function FontPicker(props) {
			const families = Array.isArray(props.families) ? props.families : [];
			const value = typeof props.value === "string" ? props.value : "";
			const [open, setOpen] = react.useState(false);
			const [query, setQuery] = react.useState("");
			const [anchor, setAnchor] = react.useState(null);
			const wrapRef = react.useRef(null);

			react.useEffect(() => {
				if (!open) return undefined;
				const onDismiss = (event) => {
					// Clicks inside the picker (including the list, which is a fixed
					// positioned child) must not dismiss it.
					if (wrapRef.current !== null && wrapRef.current.contains(event.target)) return;
					if (event.type === "keydown" && event.key !== "Escape") return;
					setOpen(false);
					setQuery("");
				};
				document.addEventListener("mousedown", onDismiss);
				document.addEventListener("keydown", onDismiss);
				return () => {
					document.removeEventListener("mousedown", onDismiss);
					document.removeEventListener("keydown", onDismiss);
				};
			}, [open]);

			const toggle = (event) => {
				if (open) {
					setOpen(false);
					return;
				}
				const rect = event.currentTarget.getBoundingClientRect();
				setAnchor({
					left: rect.left,
					top: rect.bottom + 4,
					width: Math.max(rect.width, 240)
				});
				setOpen(true);
			};

			const pick = (family) => {
				props.onPick(family);
				setOpen(false);
				setQuery("");
			};

			const needle = query.trim().toLowerCase();
			const shown = needle.length === 0 ? families : families.filter((family) => family.toLowerCase().includes(needle));

			return react.createElement(
				"div",
				{ style: rowStyles.pickerWrap, ref: wrapRef },
				react.createElement(
					"button",
					{ type: "button", style: rowStyles.select, onClick: toggle, title: value },
					value.length > 0 ? value : props.placeholder
				),
				open && anchor !== null
					? react.createElement(
							"div",
							{
								style: {
									...rowStyles.list,
									left: `${anchor.left}px`,
									top: `${anchor.top}px`,
									width: `${anchor.width}px`
								}
							},
							[
								react.createElement("input", {
									key: "__search",
									value: query,
									placeholder: props.searchPlaceholder,
									onChange: (event) => setQuery(event.target.value),
									style: rowStyles.search,
									autoFocus: true
								}),
								react.createElement(
									"div",
									{ key: "__default", style: rowStyles.item, onClick: () => pick("") },
									props.placeholder
								)
							].concat(
								shown.map((family) =>
									react.createElement(
										"div",
										{
											key: family,
											style: family === value ? { ...rowStyles.item, ...rowStyles.itemActive } : rowStyles.item,
											onClick: () => pick(family)
										},
										family
									)
								)
							)
						)
					: null
			);
		}

		function TokyoNightRow(props) {
			const t = (key) => {
				try {
					if (props !== null && typeof props === "object" && typeof props.t === "function") {
						const value = props.t(key);
						if (typeof value === "string" && value.length > 0) return value;
					}
				} catch {
					// fall through to the baked-in Chinese text
				}
				return typeof zh[key] === "string" ? zh[key] : key;
			};
			const useStore = typeof props.useStore === "function" ? props.useStore : () => null;
			const snapshot = useStore((state) => state) ?? {};
			const [font, setFont] = react.useState(() => (typeof snapshot.font === "string" ? snapshot.font : ""));
			const [codeFont, setCodeFont] = react.useState(() => (typeof snapshot.codeFont === "string" ? snapshot.codeFont : ""));
			// Start from the built-in catalog, then swap in what is really installed.
			const [monoFonts, setMonoFonts] = react.useState(() => (Array.isArray(systemFontCache) ? systemFontCache : MONO_FONTS));
			react.useEffect(() => {
				let cancelled = false;
				void loadSystemFonts().then((families) => {
					if (!cancelled && Array.isArray(families) && families.length > 0) setMonoFonts(families);
				});
				return () => {
					cancelled = true;
				};
			}, []);
			const chosen = typeof snapshot.chosen === "string" ? snapshot.chosen : "";
			const call = (name, argument) => {
				try {
					if (typeof props[name] === "function") props[name](argument);
				} catch {
					// runtime gone — leave the row as it is
				}
			};
			const themeButton = (id, label) =>
				react.createElement(
					"button",
					{
						type: "button",
						key: id,
						onClick: () => call("setTheme", id),
						"aria-pressed": chosen === id,
						style: { ...rowStyles.button, ...(chosen === id ? rowStyles.buttonActive : {}) }
					},
					label
				);
			const detail = `${t("row.diagnostics")}: ${snapshot.preference || "—"} · bg-base ${snapshot.bgBase || "—"} · chrome ${snapshot.chrome ? "on" : "off"} · hosts ${typeof snapshot.hosts === "number" ? snapshot.hosts : 0}/${typeof snapshot.hostTotal === "number" ? snapshot.hostTotal : 0} · frost ${typeof snapshot.frost === "number" ? snapshot.frost : 0} · panels ${typeof snapshot.panels === "number" ? snapshot.panels : 0} · masks ${typeof snapshot.masks === "number" ? snapshot.masks : 0} · heals ${typeof snapshot.heals === "number" ? snapshot.heals : 0} · plates ${typeof snapshot.plateHeals === "number" ? snapshot.plateHeals : 0} · fonts ${snapshot.fontSource || "-"}/${typeof snapshot.fontCount === "number" ? snapshot.fontCount : 0}`;
			return react.createElement(
				"div",
				{ style: rowStyles.group },
				react.createElement("span", { style: rowStyles.title }, t("row.title")),
				react.createElement("span", { style: rowStyles.description }, t("row.description")),
				react.createElement(
					"div",
					{ style: rowStyles.buttonRow },
					react.createElement("span", { style: rowStyles.label }, t("row.theme")),
					themeButton(SKINS[0].id, t("row.themeNight")),
					themeButton(SKINS[1].id, t("row.themeDay")),
					themeButton(NATIVE_SKIN, t("row.themeNative"))
				),
				react.createElement(
					"div",
					{ style: rowStyles.buttonRow },
					react.createElement("span", { style: rowStyles.label }, t("row.acrylic")),
					react.createElement(
						"button",
						{
							type: "button",
							onClick: () => call("setAcrylic", !(snapshot.acrylic === true)),
							"aria-pressed": snapshot.acrylic === true,
							style: { ...rowStyles.button, ...(snapshot.acrylic === true ? rowStyles.buttonActive : {}) }
						},
						snapshot.acrylic === true ? t("row.acrylicOn") : t("row.acrylicOff")
					)
				),
				react.createElement(
					"div",
					{ style: rowStyles.buttonRow },
					react.createElement("span", { style: rowStyles.label }, t("row.font")),
					react.createElement(FontPicker, {
						families: monoFonts,
						value: font,
						placeholder: t("row.fontDefault"),
						searchPlaceholder: t("row.fontSearch"),
						onPick: (next) => {
							setFont(next);
							call("setFont", { font: next, codeFont });
						}
					}),
					react.createElement(
						"button",
						{
							type: "button",
							style: rowStyles.button,
							onClick: () => {
								setFont("");
								setCodeFont("");
								call("setFont", { font: "", codeFont: "" });
							}
						},
						t("row.clear")
					)
				),
				react.createElement(
					"div",
					{ style: rowStyles.buttonRow },
					react.createElement("span", { style: rowStyles.label }, t("row.codeFont")),
					react.createElement(FontPicker, {
						families: monoFonts,
						value: codeFont,
						placeholder: t("row.fontDefault"),
						searchPlaceholder: t("row.fontSearch"),
						onPick: (next) => {
							setCodeFont(next);
							call("setFont", { font, codeFont: next });
						}
					})
				),
				react.createElement("span", { style: rowStyles.description }, t("row.fontMonoHint")),
				react.createElement("span", { style: rowStyles.diagnostics }, detail)
			);
		}

		/** Row mirror store; the theme/change listener is the only writer. */
		function createRowStore() {
			return _store.defineStore({
				init: () => ({ chosen: "", preference: "", font: "", codeFont: "", acrylic: true, chrome: false, hosts: 0, hostTotal: 0, frost: 0, panels: 0, masks: 0, heals: 0, plateHeals: 0, fontSource: "", fontCount: 0, bgBase: "", revision: -1 }),
				actions: {
					sync: (d, payload) => {
						if (typeof payload.revision !== "number" || payload.revision <= d.revision) return;
						d.chosen = payload.chosen === null ? "" : String(payload.chosen || "");
						d.preference = typeof payload.preference === "string" ? payload.preference : "";
						d.font = typeof payload.font === "string" ? payload.font : "";
						d.codeFont = typeof payload.codeFont === "string" ? payload.codeFont : "";
						d.acrylic = payload.acrylic !== false;
						d.chrome = payload.chrome === true;
						d.hosts = typeof payload.hosts === "number" ? payload.hosts : 0;
						d.hostTotal =
							payload.hostStats !== null && typeof payload.hostStats === "object"
								? Number(payload.hostStats.matched) || 0
								: 0;
						d.frost = typeof payload.frost === "number" ? payload.frost : 0;
						d.panels = typeof payload.panels === "number" ? payload.panels : 0;
						d.masks = typeof payload.masks === "number" ? payload.masks : 0;
						d.heals = typeof payload.heals === "number" ? payload.heals : 0;
						d.plateHeals = typeof payload.plateHeals === "number" ? payload.plateHeals : 0;
						d.fontSource = typeof payload.fontSource === "string" ? payload.fontSource : "";
						d.fontCount = typeof payload.fontCount === "number" ? payload.fontCount : 0;
						d.bgBase = typeof payload.bgBase === "string" ? payload.bgBase : "";
						d.revision = payload.revision;
					}
				}
			});
		}
		//#endregion

		//#region tokyo-night: client plugin body
		/** Required services: theme runtime plus slots and locale for the row. */
		const inject = ["slots", "locale", "theme"];

		function apply(ctx) {
			try {
				applyInner(ctx);
			} catch (error) {
				// A theme plugin must never be able to take the interface down with
				// it: fail loudly in the console, leave the shell untouched.
				try {
					console.error("[tokyo-night] activation failed:", error);
				} catch {
					// console unavailable
				}
			}
		}

		function applyInner(ctx) {
			themeService = ctx.theme;
			// Scan once, right away: the settings row may not be mounted for a while,
			// and the diagnostics should report a real number from the first snapshot.
			void loadSystemFonts().then(() => {
				// report() is hoisted, so it is safe here even though the scheduler is
				// wired later; a failure only costs one diagnostics push.
				try {
					void report();
				} catch {
					// diagnostics only
				}
			});
			/** Set once the plugin is disposed: late async callbacks bail out. */
			let disposed = false;

			// Register skin by skin: one bad palette must not cost the other theme.
			const disposers = [];
			for (const skin of SKINS) {
				try {
					disposers.push(ctx.theme.register(skin));
				} catch (error) {
					try {
						console.error(`[tokyo-night] skin ${skin.id} rejected:`, error);
					} catch {
						// console unavailable
					}
				}
			}
			ctx.effect(() => () => {
				for (const dispose of disposers) {
					try {
						dispose();
					} catch {
						// already disposed
					}
				}
			}, "tokyo-night: theme registration");

			const rowStore = createRowStore();
			let rowActions = null;
			let revision = 0;

			const syncRow = (next) => {
				if (rowActions === null) return;
				try {
					rowActions.sync({
						chosen: readChosen(),
						preference: preferenceOf(),
						font: readFont("font"),
						codeFont: readFont("code"),
						acrylic: readAcrylic(),
						chrome: isChromeMounted(),
						hosts: blurHostCount,
						hostStats: blurHostStats,
						frost: frostCount,
						panels: panelsCount,
						panelDebug: panelDebug.slice(0, 4),
						masks: maskCount,
						maskDebug: maskDebug.slice(0, 4),
						heals: healsCount,
						plateHeals: plateHealsCount,
						// The plate evidence travels in the status report, not the row:
						// the row's detail line already carries nine counters and the
						// store would only copy fields it knows.
						fontSource: fontSource,
						fontCount: fontCount,
						frostTargets: frostTargets.slice(0, 6),
						bgBase: readComputedSurfaces().bgBase,
						canvas: readComputedSurfaces().canvas,
						material: readComputedSurfaces().material,
						revision: typeof next === "number" ? next : (revision += 1)
					});
				} catch {
					// store disposed
				}
			};

			let reportTimer = null;
			const scheduleReport = () => {
				if (reportTimer !== null) clearTimeout(reportTimer);
				reportTimer = setTimeout(() => {
					reportTimer = null;
					void report();
				}, REPORT_DEBOUNCE_MS);
			};
			/* Expose the debounced reporter to the module-scope re-arm timer. */
			reportRequest = scheduleReport;

			/** Theme choice, acrylic layer and font override applied together. */
			const sync = () => {
				syncChrome(isOursActive());
				syncFont(readFont("font"), readFont("code"), isOursActive());
			};


			ctx.on("theme/change", (snapshot) => {
				sync();
				revision += 1;
				syncRow(typeof snapshot === "object" && snapshot !== null && typeof snapshot.revision === "number" ? snapshot.revision : revision);
				// Translate, never mirror. 0.2.2 closed the preference to
				// `light | dark | system` and keeps it in the user settings
				// document, so its value is the shell's answer, not the user
				// leaving our theme; mapping it decides our palette. The stored
				// choice only records the skin that mapping produced, and a legacy
				// native value left by an older build is overwritten for good.
				const stored = readChosen();
				const known = stored === NATIVE_SKIN || SKINS.some((skin) => skin.id === stored);
				if (!known) {
					const want = desiredSkin();
					if (want !== "") persist({ chosen: want });
				}
				if (assertSkin()) {
					const want = desiredSkin();
					if (want !== "") persist({ chosen: want });
				}
				if (isOursActive()) writeLayerPreference(desiredSkin());
				scheduleReport();
			});

			ctx.effect(
				() =>
					ctx.locale.register(SETTINGS_NS, {
						zh,
						en
					}),
				"tokyo-night: settings dictionaries"
			);
			ctx.slots.inject("settings.general.item", () =>
				ctx.slots.register(
					{
						name: "settings.general.item",
						id: ROW_ID,
						order: 20,
						label: "Tokyo Night",
						store: rowStore,
						locale: SETTINGS_NS,
						inject: (actions) => {
							rowActions = actions;
							syncRow(revision);
							return {
								setTheme: (id) => {
									persist({ chosen: id });
									writeLayerPreference(id);
									if (id === NATIVE_SKIN) {
										// 默认: hand the palette back to the shell
										setNativePreference("system");
									} else {
										try {
											ctx.theme.setTheme(id);
										} catch {
											// runtime not ready — the choice is stored anyway
										}
									}
									sync();
									syncRow((revision += 1));
								},
								setFont: (payload) => {
									const next = payload !== null && typeof payload === "object" ? payload : {};
									persist({ font: String(next.font || ""), codeFont: String(next.codeFont || "") });
									sync();
									syncRow((revision += 1));
								},
								setAcrylic: (on) => {
									persist({ acrylic: on === true });
									sync();
									syncRow((revision += 1));
								}
							};
						}
					},
					TokyoNightRow
				)
			);

			/** Push the desired skin onto the runtime; true when it had to change. */
			const assertSkin = () => {
				const want = desiredSkin();
				if (want === "" || preferenceOf() === want) return false;
				try {
					ctx.theme.setTheme(want);
					return true;
				} catch {
					return false;
				}
			};

			/**
			 * Boot: push whichever of our skins the shell's appearance resolves to.
			 *
			 * 0.2.2 enumerates the preference (`light | dark | system`) and keeps
			 * it in the user settings document, so our own id cannot survive a
			 * restart there: `setTheme(<registered id>)` is honoured live but
			 * never written back. The shell's appearance control is therefore the
			 * durable store, and this pass translates it instead of replaying a
			 * value the runtime has already discarded.
			 */
			const applyChosen = () => {
				const want = desiredSkin();
				if (want === "") return;
				assertSkin();
				writeLayerPreference(want);
			};

			applyChosen();
			const bootTimer = setTimeout(() => {
				applyChosen();
				sync();
				syncRow((revision += 1));
				scheduleReport();
			}, REASSERT_DELAY_MS);

			hydrate().then(() => {
				if (disposed) return;
				applyChosen();
				sync();
				syncRow((revision += 1));
				scheduleReport();
			});

			/**
			 * The heal: the actual recovery work behind the recovery net's
			 * triggers (see recoveryProbe).
			 *
			 * The shell resets its in-memory preference on rebuilds without
			 * re-reading anything, and 0.2.2 cannot persist a third-party id at
			 * all — so the wanted skin is recomputed from the shell's own
			 * appearance every time and re-asserted whenever it diverges. `heals`
			 * counts how often it had to fire; it stays 0 in a healthy shell, and
			 * any fighting with the shell is visible there.
			 */
			const heal = () => {
				if (disposed) return;
				try {
					const want = desiredSkin();
					if (want === "") return;
					const surfaces = readComputedSurfaces();
					const runtimeLost = preferenceOf() !== want || surfaces.bgBase === "";
					const chromeWanted = preferenceOf() === want && readAcrylic();
					const chromeLost = chromeWanted && !isChromeMounted();
					if (!runtimeLost && !chromeLost) return;
					healsCount += 1;
					if (runtimeLost) {
						assertSkin();
						writeLayerPreference(want);
					}
					sync();
					syncRow((revision += 1));
					scheduleReport();
				} catch {
					// the heal must never take the interface down with it
				}
			};
			let healTimer = null;
			const scheduleHealCheck = () => {
				if (disposed || healTimer !== null) return;
				healTimer = setTimeout(() => {
					healTimer = null;
					heal();
				}, HEAL_DEBOUNCE_MS);
			};
			recovery.request = scheduleHealCheck;
			recovery.requestNow = heal;
			recoveryAttachGestures();

			ctx.effect(() => () => {
				disposed = true;
				recovery.request = null;
				recovery.requestNow = null;
				recoveryDetachGestures();
				clearTimeout(bootTimer);
				for (const timer of resetTimers) clearTimeout(timer);
				resetTimers.length = 0;
				if (healTimer !== null) {
					clearTimeout(healTimer);
					healTimer = null;
				}
				if (reportTimer !== null) clearTimeout(reportTimer);
				if (rearmTimer !== null) {
					clearTimeout(rearmTimer);
					rearmTimer = null;
				}
				syncChrome(false);
				unmountStyle("font");
				styleElements.chrome = null;
				styleElements.font = null;
			}, "tokyo-night: acrylic layer");
		}
		//#endregion

		exports.SKINS = SKINS;
		exports.ACRYLIC = ACRYLIC;
		exports.ACRYLIC_ENABLED = ACRYLIC_ENABLED;
		exports.BASE_CSS = BASE_CSS;
		exports.CHROME_CSS = CHROME_CSS;
		exports.HOST_SELECTORS = HOST_SELECTORS;
		exports.HOST_ATTRIBUTE = HOST_ATTRIBUTE;
		exports.FROST_SELECTORS = FROST_SELECTORS;
		exports.FROST_ATTRIBUTE = FROST_ATTRIBUTE;
		exports.MONO_FONTS = MONO_FONTS;
		exports.MONO_FONT_BASES = MONO_FONT_BASES;
		exports.MONO_FONT_SUFFIXES = MONO_FONT_SUFFIXES;
		exports.PANEL_SELECTORS = PANEL_SELECTORS;
		exports.PANEL_FLAT_ATTRIBUTE = PANEL_FLAT_ATTRIBUTE;
		exports.PANEL_ATTRIBUTE = PANEL_ATTRIBUTE;
		exports.DEFAULT_SKIN = DEFAULT_SKIN;
		exports.NATIVE_SKIN = NATIVE_SKIN;
		exports.ROW_ID = ROW_ID;
		exports.STATE_ROUTE = STATE_ROUTE;
		exports.apply = apply;
		exports.inject = inject;
		// Exported so a test can drive the overlay census with a stub DOM: it is
		// the only probe that has to run against a live panel to be useful, and a
		// probe that silently returns nothing would waste a round trip.
		exports.overlayCensus = overlayCensus;
		exports.frameCensus = frameCensus;
		exports.preferPreviousReport = preferPreviousReport;
		exports.INSTANCE_ID = INSTANCE_ID;
		return module.exports;
	}
});
