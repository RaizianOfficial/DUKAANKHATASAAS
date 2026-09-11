# SaaS Master Design System: Vibrant Retail Glassmorphism (Light & Dark)

> **Design Philosophy**: High-contrast, tactile glassmorphism infused with modern retail vibrancy. Combines smooth geometry (`rounded-2xl` to `rounded-full`), purposeful iconography (Lucide icon system), soft pastel action cards, frosted glass surfaces (`backdrop-blur` + hairline borders), and seamless **Dual-Theme (Light + Dark)** support. Engineered for speed, clarity, and delight for Indian retail shop owners.

---

## 1. Visual Theme & Color Palette

### 1.1 Core Brand & Functional Accent Matrix

| Accent Name | Primary Hue | Pastel Pill Light | Pastel Dark Tone | Purpose / Meaning |
| :--- | :--- | :--- | :--- | :--- |
| **Emerald Retail** | `#10B981` / `#059669` | `#A7F3D0` (Text: `#064E3B`) | `#052E16` (Border: `#10B981`/30) | Primary brand, New Bill, sales growth, completed payments, positive flow |
| **Sky Cash** | `#0284C7` / `#38BDF8` | `#BAE6FD` (Text: `#0C4A6E`) | `#082F49` (Border: `#38BDF8`/30) | Jama (Payments), digital cash counters, bills summary |
| **Lavender Khata** | `#7C3AED` / `#A855F7` | `#DDD6FE` (Text: `#4C1D95`) | `#2E1065` (Border: `#A855F7`/30) | Customer accounts, khata management, directory |
| **Rose Baaki** | `#E11D48` / `#F43F5E` | `#FFE4E6` (Text: `#881337`) | `#4C0519` (Border: `#F43F5E`/30) | Total Baaki (Udhaar), overdue reminders, payment alerts |
| **Amber Warning** | `#D97706` / `#F59E0B` | `#FEF3C7` (Text: `#78350F`) | `#451A03` (Border: `#F59E0B`/30) | Partial payment status, pending counter bills |

---

### 1.2 Dual-Theme Color Matrix (Dark & Light Mode)

| Token Name | Dark Mode Value | Light Mode Value | Functional Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#09090B` (Deep Obsidian) | `#F8FAFC` (Clean Daylight) | Main canvas & root viewport background |
| `--bg-surface` | `#121215` / `#18181B` | `#FFFFFF` | Primary cards, list rows, header bar |
| `--bg-elevated` | `#1E1E24` / `#27272A` | `#F1F5F9` | Modals, drawers, popovers, active tabs |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | `rgba(0, 0, 0, 0.08)` | Outer card & container hairlines |
| `--border-strong` | `rgba(255, 255, 255, 0.18)` | `rgba(0, 0, 0, 0.16)` | Hover outlines, active borders, dividers |
| `--text-primary` | `#FFFFFF` | `#0F172A` (Slate 900) | Main headings, customer names, primary amounts |
| `--text-secondary`| `#A1A1AA` (Zinc 400) | `#475569` (Slate 600) | Subtitles, labels, secondary counters |
| `--text-muted` | `#71717A` (Zinc 500) | `#94A3B8` (Slate 400) | Inactive tabs, timestamps, helper placeholders |

---

## 2. Glassmorphism Design Tokens

Glass surfaces must feel physical, translucent, and never murky.

```css
/* Dark Mode Glass */
.dark {
  --glass-surface-bg: rgba(18, 18, 21, 0.82);
  --glass-card-bg: rgba(18, 18, 21, 0.88);
  --glass-nav-bg: rgba(9, 9, 11, 0.90);
  --glass-border: rgba(255, 255, 255, 0.08);
  --glass-border-hover: rgba(255, 255, 255, 0.20);
  --glass-input-bg: rgba(255, 255, 255, 0.04);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

/* Light Mode Glass */
:root:not(.dark) {
  --glass-surface-bg: rgba(255, 255, 255, 0.85);
  --glass-card-bg: rgba(255, 255, 255, 0.92);
  --glass-nav-bg: rgba(255, 255, 255, 0.92);
  --glass-border: rgba(0, 0, 0, 0.07);
  --glass-border-hover: rgba(0, 0, 0, 0.18);
  --glass-input-bg: rgba(0, 0, 0, 0.03);
  --glass-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04);
}
```

---

## 3. Retail Dashboard Architecture

### 3.1 Top Greeting & Live Weather/Time
- **Greeting Headline**: `Good Morning / Afternoon / Evening,` with shopkeeper's name highlighted in glowing **Emerald Mint (`#10B981`)**.
- **Live Status Subtitle**: `"Sab kuch ek jagah, aur bhi aasaan."` (Clear, welcoming Hindi-English tone).
- **Time/Weather Pill Widget**: Top right rounded squircle displaying live time (`Thu, 12 Sep • 1:52 PM`) with a golden sun icon.

### 3.2 High-Conversion Quick Action Cards (Trio)
1. **+ New Bill (`#A7F3D0` mint background)**: Leading dark squircle with document-plus icon, bold title `New Bill >`, subtitle `Create & Print`.
2. **Jama (Payment) (`#BAE6FD` soft sky background)**: Leading dark squircle with Indian rupee `₹` icon, bold title `Jama (Payment) >`, subtitle `Receive Payment`.
3. **Add Customer (`#DDD6FE` soft lavender background)**: Leading dark squircle with user-plus icon, bold title `Add Customer >`, subtitle `Save New Customer`.

### 3.3 Core Metric Bento
- **Today's Sales**: Clean card with bold mono currency, bill count, and glowing emerald growth badge (`+12% vs. yesterday`).
- **Total Baaki**: Prominent card with rose badge, pending customer count, and direct action pill `View Khata →`.
- **Operational Counters**: Two side-by-side tiles for "Bills Today" (blue icon) and "Customers" (purple icon).
- **Growth Banner**: Emerald rounded card with mini analytics bar chart icon: *"Keep your business growing! Add more customers and track your sales easily. >"*

---

## 4. Mobile Bottom Navigation & PWA Ergonomics

- **Height & Safe Area**: Full iOS & Android bottom safe-area inset compliance (`pb-[max(0.5rem,env(safe-area-inset-bottom))]`).
- **5 Navigation Items**:
  1. **Home** (`LayoutDashboard` / `Store`) with active green indicator dot.
  2. **Bills** (`Receipt` / `FileText`).
  3. **Scan** (Center elevated circular emerald glowing button with QR / Barcode icon).
  4. **Khata** (`BookOpen`).
  5. **More** (`Grid` / `MoreHorizontal`).
- **PWA Capabilities**:
  - Installable via browser standard prompt (`beforeinstallprompt`) and custom floating banner.
  - Settings screen one-tap "Install DukaanKhata to Home Screen".
  - Dedicated iOS Safari "Add to Home Screen" visual guide.
  - High-resolution icons (`192x192`, `512x512`, `apple-touch-icon`).

---

## 5. Typography Standards

| Role | Font Family | Weight | Size |
| :--- | :--- | :--- | :--- |
| **Hero Greeting** | `Plus Jakarta Sans` | 700 / 800 | 24px - 32px |
| **Section & Card Titles** | `Plus Jakarta Sans` | 600 / 700 | 16px - 20px |
| **Metric Figures** | `JetBrains Mono` / `Plus Jakarta Sans` | 700 | 22px - 32px |
| **Body & Labels** | `Plus Jakarta Sans` | 400 / 500 / 600 | 13px - 15px |
| **Captions & Meta** | `Plus Jakarta Sans` | 500 | 11px - 12px |

---

## 6. Iconography Standards

- **Source**: `lucide-react`.
- **Style**: 1.75px crisp stroke width.
- **Squircles**: All icons in metric cards, quick actions, and lists are encased in rounded-xl (`12px`) squircles with contextual subtle tints.
