# SaaS Master Design System: Minimal Monochrome Glass

> **Design Philosophy**: High-contrast minimal monochrome aesthetics paired with rounded geometry (`rounded-2xl` to `rounded-full`), ubiquitous iconography (Lucide icon system), and frosted glassmorphism (`backdrop-blur` + hairline borders). Engineered for clarity, focus, and elegance.

---

## 1. Visual Theme & Color Palette

### 1.1 Monochrome Color Matrix (Dark & Light)

| Token Name | Hex / Value | Dark Mode Usage | Light Mode Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#09090B` / `#000000` | Canvas base & root background | Deep contrast dark elements |
| `--bg-surface` | `#121215` / `#18181B` | Primary card & section surfaces | `#F4F4F5` / `#FFFFFF` |
| `--bg-elevated` | `#1E1E24` / `#27272A` | Popovers, modals, dropdowns | `#E4E4E7` / `#F1F1F4` |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Outer card hairline borders | `rgba(0, 0, 0, 0.08)` |
| `--border-strong` | `rgba(255, 255, 255, 0.18)` | Hover outlines & focused states | `rgba(0, 0, 0, 0.2)` |
| `--text-primary` | `#FFFFFF` | Headings, hero titles, primary text | `#09090B` |
| `--text-secondary`| `#A1A1AA` | Subtitles, labels, navigation items | `#52525B` |
| `--text-muted` | `#71717A` | Captions, timestamps, placeholders | `#71717A` |
| `--accent-white` | `#FFFFFF` | Primary CTA button background & glow | `#09090B` |
| `--accent-black` | `#09090B` | Primary CTA button text (Dark mode) | `#FFFFFF` |

### 1.2 Monochrome Semantic Indicators

Even in a monochrome system, status indicators remain subtle and monochrome with distinct icon and badge treatment:
- **Active / Success**: Frosted badge with Check icon + Bright White / Light Silver accent + soft ambient ring.
- **Pending / Warning**: Frosted badge with Clock/Alert icon + Muted Silver / Slate accent.
- **Critical / Danger**: Frosted badge with X/Flame icon + Inverted solid fill or high-contrast border.

---

## 2. Glassmorphism Design Tokens

Glass surfaces must feel translucent, physical, and never murky.

```css
:root {
  /* Glass Surface Backgrounds */
  --glass-bg-subtle: rgba(255, 255, 255, 0.03);
  --glass-bg-medium: rgba(255, 255, 255, 0.06);
  --glass-bg-elevated: rgba(255, 255, 255, 0.10);
  --glass-bg-floating: rgba(18, 18, 21, 0.75);

  /* Glass Borders (Hairline 1px) */
  --glass-border-subtle: 1px solid rgba(255, 255, 255, 0.08);
  --glass-border-highlight: 1px solid rgba(255, 255, 255, 0.18);
  --glass-border-glow: 1px solid rgba(255, 255, 255, 0.35);

  /* Backdrop Blur Matrix */
  --blur-nav: blur(20px) saturate(180%);
  --blur-card: blur(14px) saturate(160%);
  --blur-modal: blur(24px) saturate(190%);

  /* Shadows & Ambient Reflections */
  --glass-shadow-sm: 0 4px 16px -2px rgba(0, 0, 0, 0.5);
  --glass-shadow-lg: 0 12px 40px -4px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06) inset;
  --glass-glow: 0 0 24px rgba(255, 255, 255, 0.08);
}
```

---

## 3. Geometry & Corner Radii ("Good Round UI")

All interface elements feature smooth, continuous rounded geometry without sharp aggressive corners.

| Element Hierarchy | Border Radius Token | Pixel Size | Tailwind Equivalent |
| :--- | :--- | :--- | :--- |
| **Outer Containers & App Shells** | `--radius-3xl` | `24px` - `28px` | `rounded-3xl` |
| **Cards, Modals, Bento Grid Panels** | `--radius-2xl` | `18px` - `20px` | `rounded-2xl` |
| **Inner Panels, List Groups, Tables** | `--radius-xl` | `14px` - `16px` | `rounded-xl` |
| **Buttons, Text Inputs, Dropdowns** | `--radius-lg` | `12px` - `14px` | `rounded-xl` / `rounded-lg` |
| **Badges, Status Chips, Floating Nav & Action Pills** | `--radius-full` | `9999px` | `rounded-full` |
| **Icon Container Squircles** | `--radius-md` | `10px` - `12px` | `rounded-xl` |

---

## 4. Iconography Standards ("Icons Everywhere Needed")

Icons are central visual anchors that reduce cognitive load, provide immediate affordance, and elevate the monochrome aesthetic.

### 4.1 Icon System Rules
- **Library**: `lucide-react` (or `@phosphor-icons/react` line style).
- **Stroke Width**: `1.5px` by default (delicate, high-tech precision), `1.75px` for active or focused states.
- **Sizes**:
  - `14px - 16px` (`size-3.5` / `size-4`): Badges, breadcrumbs, input adornments, inline links.
  - `18px - 20px` (`size-4.5` / `size-5`): Navigation menus, standard button triggers, table actions.
  - `22px - 24px` (`size-5.5` / `size-6`): Feature headers, metric card icon badges, modal titles.
  - `32px+` (`size-8`): Empty states, hero visual anchors, onboarding steps.

### 4.2 Ubiquitous Icon Placements
1. **Navigation & Sidebar**: Every link has a dedicated Lucide icon (e.g., `LayoutDashboard`, `Layers`, `Activity`, `Users`, `Settings`, `ShieldCheck`, `Terminal`).
2. **Action Buttons**:
   - Primary: Icon leading or trailing (e.g., `<Plus className="w-4 h-4 mr-2" /> New Project`, `Get Started <ArrowRight className="w-4 h-4 ml-2" />`).
   - Secondary & Ghost: Icon-led for clear context (e.g., `<Download /> Export`, `<Copy /> Copy Key`, `<Filter /> Filter`).
3. **Form Inputs**: Every input includes a contextual leading icon (e.g., `<Search />` in search bars, `<Mail />` for emails, `<Lock />` for passwords, `<Key />` for API tokens).
4. **Metric & Stat Cards**: Prominent squircle glass icon container at the top right or top left (`bg-white/5 border border-white/10 p-2.5 rounded-xl`).
5. **Status Badges & Chips**: Dot indicator or mini icon (e.g., `<Sparkles />`, `<CheckCircle2 />`, `<AlertCircle />`, `<Zap />`).
6. **Tabs & Segmented Controls**: Tab label preceded by corresponding iconography.
7. **Empty States & Onboarding**: Centered glass-encased icon with glowing ambient backdrop.

---

## 5. Typography System

| Role | Font Family | Weight | Size | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Hero** | `Plus Jakarta Sans` / `Geist Sans` / `Inter` | 700 / 800 | 40px - 64px | 1.1 | `-0.03em` |
| **H1 / Page Title** | `Plus Jakarta Sans` / `Geist Sans` | 600 / 700 | 28px - 36px | 1.2 | `-0.02em` |
| **H2 / Section Title** | `Plus Jakarta Sans` / `Geist Sans` | 600 | 20px - 24px | 1.3 | `-0.015em` |
| **H3 / Card Header** | `Plus Jakarta Sans` / `Geist Sans` | 600 | 16px - 18px | 1.4 | `-0.01em` |
| **Body (Default)** | `Inter` / `Geist Sans` | 400 / 500 | 14px - 15px | 1.5 | `normal` |
| **Caption & Labels** | `Inter` / `Geist Sans` | 500 | 12px - 13px | 1.4 | `0.01em` |
| **Metrics / Numerical** | `JetBrains Mono` / `Geist Mono` | 600 | 24px - 36px | 1.2 | `-0.02em` |
| **Code / Keys / Hashes**| `JetBrains Mono` / `Geist Mono` | 400 / 500 | 12px - 13px | 1.5 | `normal` |

---

## 6. Component Blueprint & Hierarchy

### 6.1 Glass Cards & Bento Tiles
- **Container**: `bg-[#121215]/80 backdrop-blur-md border border-white/[0.08] rounded-2xl p-6`
- **Hover State**: `hover:border-white/20 hover:bg-[#18181B]/90 hover:-translate-y-0.5 transition-all duration-200`
- **Header Structure**: Leading icon in glass squircle + Title + Optional badge or trailing action button.

### 6.2 Buttons & Action Controls
- **Primary CTA (Solid Monochrome)**: `bg-white text-black hover:bg-zinc-200 active:scale-[0.98] font-medium rounded-xl px-5 py-2.5 flex items-center shadow-lg shadow-white/5`
- **Glass / Secondary**: `bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.12] rounded-xl px-4 py-2.5 flex items-center transition-all`
- **Ghost / Action**: `hover:bg-white/[0.06] text-zinc-400 hover:text-white rounded-lg p-2 transition-all`
- **Floating Action Pill**: `bg-black/60 backdrop-blur-xl border border-white/15 text-white rounded-full px-4 py-2 shadow-2xl flex items-center gap-2`

### 6.3 Input Fields
- `bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 transition-all text-sm`
- Includes leading icon (`text-zinc-400 group-focus-within:text-white`).

### 6.4 Modals & Drawer Overlays
- **Backdrop**: `bg-black/70 backdrop-blur-md fixed inset-0 z-50`
- **Dialog Box**: `bg-[#121215]/90 backdrop-blur-2xl border border-white/15 rounded-3xl p-7 shadow-2xl max-w-lg w-full`

---

## 7. Motion & Micro-interactions

- **Standard Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (snappy ease-out).
- **Fast Interactive Transition**: `150ms` (buttons, icons, menu hovers).
- **Smooth Surface Transition**: `250ms` (card elevation, drawer open, modal reveal).
- **Glass Shimmer / Border Glow**: Subtle radial-gradient mask moving along borders on card hover.

---

## 8. Anti-Patterns to Avoid

- ❌ **No saturated rainbow hues**: Avoid non-monochrome bright colors (unless essential external logos/data visualizations).
- ❌ **No thick opaque borders**: Never use heavy 2px-3px solid gray borders; keep them translucent 1px hairlines (`border-white/10`).
- ❌ **No sharp rectangular blocks**: Avoid `rounded-none` or `rounded-xs` except for raw terminal views.
- ❌ **No text-only lists/buttons without visual cues**: Avoid naked buttons or empty navigation rows without icons.
- ❌ **No over-blurred unreadable text**: Ensure all glass overlays maintain at least 4.5:1 WCAG text contrast against underlying blurred content.
