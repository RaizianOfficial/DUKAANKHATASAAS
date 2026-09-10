# DukaanKhata — Master Design System Reference (DESIGN_SYSTEM.md)

> **Document Status**: Approved Baseline  
> **Document Authority**: #5 (Defines Visual Rules, Tokens, Tailwind Tokens, Component Layouts, and Styling Hierarchy)

---

## 1. Visual Theme: Minimal Monochrome Glass

DukaanKhata implements a high-contrast **Minimal Monochrome Glass** aesthetic. The design is dark-first, crisp, and distraction-free, engineered specifically for high readability under diverse lighting conditions (such as bright sunlight or dimly lit store counters).

### Core Aesthetic Pillars
1. **Monochrome Purity**: Deep obsidian, rich zinc elevation layers, and pure white high-contrast typography. Zero rainbow or saturated accent palettes.
2. **Controlled Glassmorphism**: Physical frosted glass with backdrop blur and hairline translucent borders on navigation, cards, and floating elements—never blurring vital text content.
3. **Rounded Modern Geometry**: Generous, smooth corner radii (`rounded-2xl` to `rounded-full`) preventing sharp rectangular harshness.
4. **Ubiquitous Iconography**: Consistent Lucide line icons (`1.5px` stroke) across every interactive action, input, and stat tile.

---

## 2. Design Tokens Matrix

### 2.1 Color Matrix (Dark & Light)

| Token Name | Hex / Value | Dark Mode Usage (Default) | Light Mode Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#09090B` / `#000000` | Root background & canvas | Off-white canvas (`#FAFAFA`) |
| `--bg-surface` | `#121215` / `#18181B` | Primary cards, panels, containers | `#FFFFFF` |
| `--bg-elevated` | `#1E1E24` / `#27272A` | Popovers, modals, dropdowns | `#F4F4F5` |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | 1px hairline card borders | `rgba(0, 0, 0, 0.08)` |
| `--border-strong` | `rgba(255, 255, 255, 0.18)` | Hover outlines & focused states | `rgba(0, 0, 0, 0.20)` |
| `--text-primary` | `#FFFFFF` | Headings, hero metrics, active labels | `#09090B` |
| `--text-secondary`| `#A1A1AA` | Subtitles, labels, navigation items | `#52525B` |
| `--text-muted` | `#71717A` | Timestamps, placeholders, hints | `#71717A` |
| `--cta-bg` | `#FFFFFF` | Primary action button fill | `#09090B` |
| `--cta-text` | `#09090B` | Primary action button text | `#FFFFFF` |

### 2.2 Glassmorphism & Blur Tokens

```css
:root {
  /* Translucent Surface Fills */
  --glass-subtle: rgba(255, 255, 255, 0.03);
  --glass-medium: rgba(255, 255, 255, 0.06);
  --glass-elevated: rgba(255, 255, 255, 0.10);
  --glass-nav: rgba(18, 18, 21, 0.85);

  /* Hairline Frosted Borders */
  --glass-border: 1px solid rgba(255, 255, 255, 0.08);
  --glass-border-focus: 1px solid rgba(255, 255, 255, 0.25);

  /* Backdrop Blur Matrix */
  --blur-nav: blur(20px) saturate(180%);
  --blur-card: blur(14px) saturate(160%);
  --blur-modal: blur(24px) saturate(190%);

  /* Ambient Glass Glow & Shadows */
  --shadow-glass: 0 8px 32px 0 rgba(0, 0, 0, 0.6);
  --shadow-glass-inset: inset 0 1px 0 0 rgba(255, 255, 255, 0.08);
}
```

---

## 3. Geometry & Corner Radii

| Layer | Token | Tailwind Class | Value |
| :--- | :--- | :--- | :--- |
| **App Shell & Outer Modals** | `--radius-3xl` | `rounded-3xl` | `24px` |
| **Cards, Bento Tiles, Bill Slips** | `--radius-2xl` | `rounded-2xl` | `18px` |
| **Inner Panels, List Containers** | `--radius-xl` | `rounded-xl` | `14px` |
| **Buttons, Inputs, Select Boxes** | `--radius-lg` | `rounded-xl` | `12px` |
| **Icon Container Squircles** | `--radius-md` | `rounded-xl` | `10px` |
| **Badges, Status Chips, Action Pills** | `--radius-full` | `rounded-full` | `9999px` |

---

## 4. Typography System

```
UI & Headings: Geist Sans / Inter / Plus Jakarta Sans
Numbers & Metrics: Geist Mono / JetBrains Mono
```

| Type Scale | Font Weight | Size | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Metric Hero** | Bold (700) | `32px - 44px` | `1.1` | `-0.03em` |
| **H1 (Page Title)** | SemiBold (600) | `24px - 28px` | `1.2` | `-0.02em` |
| **H2 (Section Header)** | SemiBold (600) | `18px - 20px` | `1.3` | `-0.015em` |
| **Body (Default UI)** | Regular (400) / Medium (500) | `14px - 15px` | `1.5` | `normal` |
| **Caption & Helper** | Medium (500) | `12px - 13px` | `1.4` | `0.01em` |
| **Currency & Numbers** | SemiBold (600) Monospace | `16px - 28px` | `1.2` | `-0.02em` |

---

## 5. Iconography Architecture (Lucide React)

- **Standard Stroke Width**: `1.5px` (precise, technical aesthetic); `1.75px` for active states.
- **Icon Sizing Rules**:
  - `size-4` (`16px`): Input field leading icons, badges, inline text links.
  - `size-5` (`20px`): Navigation links, standard buttons, table row actions.
  - `size-6` (`24px`): Bento metric card headers, modal titles.
  - `size-8` (`32px`): Empty states, onboarding prompts.
- **Icon Container Component**:
  ```tsx
  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white">
    <Icon className="w-5 h-5 stroke-[1.5]" />
  </div>
  ```

---

## 6. Core Component Blueprints

### 6.1 Action Buttons
- **Primary CTA**:
  ```html
  <button class="bg-white text-black hover:bg-zinc-200 active:scale-[0.98] font-medium rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-lg shadow-white/5 transition-all text-sm">
    <Plus class="w-4 h-4" /> New Bill
  </button>
  ```
- **Secondary / Glass Button**:
  ```html
  <button class="bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.10] rounded-xl px-4 py-2.5 flex items-center gap-2 transition-all text-sm">
    <ArrowDownLeft class="w-4 h-4" /> Record Payment
  </button>
  ```
- **Ghost Action Pill**:
  ```html
  <button class="hover:bg-white/[0.06] text-zinc-400 hover:text-white rounded-lg p-2 transition-all">
    <MoreVertical class="w-4 h-4" />
  </button>
  ```

### 6.2 Input Fields
- **Container**:
  ```html
  <div class="relative flex items-center">
    <Search class="absolute left-3.5 w-4 h-4 text-zinc-500" />
    <input class="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all text-sm" />
  </div>
  ```

### 6.3 Glass Metric Bento Card
- **Structure**:
  ```html
  <div class="bg-[#121215]/80 backdrop-blur-md border border-white/[0.08] rounded-2xl p-5 hover:border-white/20 transition-all">
    <div class="flex items-center justify-between mb-3">
      <span class="text-xs text-zinc-400 font-medium">TODAY'S SALES</span>
      <div class="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white">
        <TrendingUp class="w-4 h-4 stroke-[1.5]" />
      </div>
    </div>
    <div class="text-2xl font-bold font-mono text-white">₹14,850.00</div>
    <span class="text-xs text-zinc-500 mt-1 block">18 Bills Generated</span>
  </div>
  ```

---

## 7. Anti-Patterns & Visual Constraints

- ❌ **No Rainbow UI**: Do not use red/green/blue gradients or colorful container backgrounds.
- ❌ **No Heavy Opaque Borders**: Always use hairline `1px` borders with low opacity (`rgba(255,255,255,0.08)`).
- ❌ **No Sharp Rectangular Blocks**: Ensure all cards and buttons use `rounded-xl` or `rounded-2xl`.
- ❌ **No Excessive Blur on Content**: `backdrop-filter` is applied to surfaces, never obscuring underlying text readability.
- ❌ **No Unlabeled / Icon-less Action Buttons**: All primary action buttons must carry contextual Lucide icons.
