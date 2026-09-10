# UI Rules: Minimal Monochrome Glass SaaS

All front-end UI and component development in this workspace must strictly adhere to the following rules:

1. **Monochrome Palette Only**:
   - Never introduce rainbow or random vibrant colors (red/green/blue accent palettes) for generic UI chrome.
   - Use high-contrast monochrome values: `#000000`, `#09090B`, `#18181B`, `#27272A`, `#71717A`, `#A1A1AA`, `#FFFFFF`.
   - Subtle status badges should use monochrome styling with icon identifiers.

2. **Rounded Geometry ("Good Round UI")**:
   - Outer layout panels and modals: `rounded-3xl` (`24px`).
   - Cards, tables, and bento tiles: `rounded-2xl` (`16px-20px`).
   - Inputs, buttons, and control elements: `rounded-xl` (`12px-14px`).
   - Badges, status chips, floating navbars, action pills: `rounded-full` (`9999px`).

3. **Required Glassmorphism & Translucency**:
   - Cards & navigation must use `backdrop-filter: blur(14px)` / `backdrop-blur-md` or `backdrop-blur-xl`.
   - Translucent background fills: `rgba(255, 255, 255, 0.03)` to `rgba(255, 255, 255, 0.08)`.
   - 1px hairline frosted borders: `rgba(255, 255, 255, 0.08)` to `rgba(255, 255, 255, 0.15)`.
   - Modals and popovers should have ambient frosted glows and drop shadows.

4. **Ubiquitous Iconography ("Icons Everywhere Needed")**:
   - Always pair interactive buttons, tabs, dropdowns, inputs, navigation links, and list rows with a relevant icon (e.g. `lucide-react`).
   - Metric/stat cards must feature a rounded squircle glass icon container.
   - Maintain a crisp `1.5px` stroke width for modern elegance.

5. **Typography & Readability**:
   - Use modern geometric sans (`Plus Jakarta Sans` or `Inter`) for headings and body.
   - Use monospace (`JetBrains Mono` or `Geist Mono`) for metrics, numeric values, timestamps, and keys.
   - Ensure minimum 4.5:1 WCAG text contrast over all frosted glass surfaces.
