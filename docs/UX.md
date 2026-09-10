# DukaanKhata — User Experience & Interface Specifications (UX.md)

> **Document Status**: Approved Baseline  
> **Document Authority**: #2 (Defines Information Architecture, Navigation, Component Interactions, Layouts, and State Machines)

---

## 1. Information Architecture & Navigation

DukaanKhata uses a flat, hierarchy-minimized structure designed so a shopkeeper can navigate anywhere in 1 tap on mobile or 1 click on desktop.

```mermaid
graph TD
    AppShell[DukaanKhata App Shell]
    AppShell --> Dashboard[1. Dashboard]
    AppShell --> Billing[2. Billing & Invoices]
    AppShell --> Khata[3. Khata / Ledger]
    AppShell --> Customers[4. Customers]
    AppShell --> Products[5. Products]
    AppShell --> Reports[6. Reports]
    AppShell --> Assistant[7. Dukaan Assistant Modal/Floating Drawer]
    AppShell --> Settings[8. Shop Settings & Voice Controls]
```

### Navigation Architecture
- **Mobile ($\le 768\text{px}$)**:
  - **Bottom Navigation Bar**: Fixed at bottom, frosted glass (`backdrop-blur-xl bg-[#121215]/85 border-t border-white/10`), containing 5 primary anchors:
    1. `Dashboard` (`LayoutDashboard` icon)
    2. `Billing` (`Receipt` icon)
    3. `Assistant` (Central prominent squircle floating button with `Sparkles` icon)
    4. `Khata` (`BookOpen` icon)
    5. `Customers` (`Users` icon)
  - **Top Bar**: Shop Name, quick connection indicator (Online/Offline), and Profile/Settings cog icon.
- **Desktop / Tablet Counter ($> 768\text{px}$)**:
  - **Left Sidebar**: Sleek frosted glass column (`w-64 border-r border-white/10 bg-[#121215]/60`), displaying shop branding, full navigation list, live assistant quick-input box at bottom, and shopkeeper profile summary.
  - **Main Canvas**: Centered max-width layout (`max-w-7xl mx-auto p-6 md:p-8`).

---

## 2. Screen-by-Screen UX Specifications

### 2.1 Operational Dashboard UX
- **Header**: Greeting (`"Namaste, Sharma Ji"`), Current Date, Quick Voice Status toggle.
- **Top Metric Cards (Bento Grid 4-Column)**:
  1. `Today's Sales`: Total value in ₹ with `TrendingUp` icon.
  2. `Bills Issued`: Count with `FileText` icon.
  3. `Total Udhaar (Outstanding)`: Total unpaid khata balance across all customers with `AlertCircle` icon.
  4. `Active Customers`: Total count with `Users` icon.
- **Primary Quick Action Bar (3 Big Rounded Buttons)**:
  - `+ New Bill` (Primary Solid White Button with `Plus` icon — prominent visual weight)
  - `Record Payment` (Glass Button with `ArrowDownLeft` icon)
  - `Add Customer` (Glass Button with `UserPlus` icon)
- **Recent Counter Activity (Card with List View)**:
  - Last 5-10 transactions with timestamps, customer names, badges (`PAID`, `CREDIT`, `PAYMENT_RECEIVED`), and quick link to view receipt or ledger.

### 2.2 Billing & Digital Cash Memo UX
**Design Goal**: Sub-30 second bill creation with minimum keystrokes.

1. **Step 1: Customer Selection (Top Section)**
   - Single search input with leading `Search` icon. Type 2 characters to auto-filter customer name or 10-digit phone.
   - If customer does not exist, a direct inline pill appears: `"+ Add '[Query]' as New Customer"`. Clicking opens a micro-drawer or automatically links name.
   - Option: `"Walk-in / Cash Customer"` checkbox for non-account quick sales.
2. **Step 2: Line Items Grid**
   - Fast item input row: `Item Name` (autocomplete dropdown from Product catalog) $\rightarrow$ `Qty` (default 1) $\rightarrow$ `Price (₹)` (auto-filled from catalog or manually typed) $\rightarrow$ `Discount (₹)` $\rightarrow$ `Add Line Item`.
   - Table displays items with quick `+` / `-` quantity steppers and a single-tap `Trash` icon.
3. **Step 3: Summary & Payment Choice**
   - Right-side / Bottom sticky card:
     - Subtotal, Bill Discount input, Grand Total (rendered in large `28px` bold `JetBrains Mono` font).
   - **Payment Mode Selector (3 Large Segmented Glass Tabs)**:
     - `[ Cash / UPI (Paid) ]`
     - `[ Credit (Udhaar) ]`
     - `[ Split (Part Cash, Part Credit) ]`
4. **Step 4: Bill Action Bar (Floating Glass Pill)**
   - Buttons: `Generate & Print Bill` (`Printer` icon), `Download PDF` (`Download` icon), `Share on WhatsApp` (`Share2` icon).
   - Triggering automatically saves the bill and posts ledger transaction if `Credit` or `Split` is chosen.

### 2.3 Khata (Digital Ledger) UX
**Design Goal**: Clear visual distinction between Udhaar given and payments received with zero mathematical ambiguity.

1. **Khata Directory View**:
   - Filterable list with search bar.
   - Sort toggles: `Highest Outstanding`, `Recent Activity`, `Alphabetical`.
   - Each customer row displays: Avatar squircle, Customer Name, Mobile Number, Last Activity date, and Outstanding Amount in bold font (e.g. `₹1,450.00`).
2. **Customer Ledger Detail Screen**:
   - **Top Card**: Customer Name, Phone, Outstanding Balance Card (`₹[Amount] Baaki`).
   - **Action Bar**:
     - `+ Record Payment (Jama)` — Green/White highlighted glass button.
     - `+ Give Credit (Udhaar)` — Inverted glass button.
     - `Send WhatsApp Statement` — Direct pre-formatted WhatsApp link button.
   - **Transaction Timeline**:
     - Chronological list.
     - Credit entries shown with `ArrowUpRight` icon (`+ ₹500 Udhaar`).
     - Payment entries shown with `ArrowDownLeft` icon (`- ₹200 Jama`).
     - Running balance shown for each line item.
     - Clicking a bill-linked transaction opens the digital cash memo slip immediately.

### 2.4 Customers UX
- Directory of all registered shop customers.
- Direct quick search and sort.
- Profile view showing:
  - Contact information and optional notes (e.g., landmark address).
  - Lifetime business volume (Total Billed vs Total Paid).
  - Current outstanding balance.
  - Linked tabs: `[ Khata Ledger ]`, `[ Bill History ]`.

### 2.5 Products Catalog UX
- Searchable product table: Name, Selling Price, Unit, SKU/Barcode, Quick Edit button.
- Floating `+ Add Product` button.
- Micro-dialog modal for product creation (3 required fields: Name, Selling Price, Unit).

### 2.6 Reports UX
- Simple date filter: `[ Today ]`, `[ Yesterday ]`, `[ This Week ]`, `[ This Month ]`, `[ Custom Range ]`.
- 4 High-impact summary cards:
  - `Total Sales Volume` (₹)
  - `Cash & UPI Received` (₹)
  - `New Udhaar Disbursed` (₹)
  - `Khata Collections Received` (₹)
- Export buttons: `Download PDF Report`, `Export CSV`.

---

## 3. Shop Assistant (Dukaan Assistant) UX

The Dukaan Assistant is accessible globally via the bottom center nav button on mobile or persistent bottom widget on desktop.

### 3.1 Conversational Sheet / Drawer Layout
- **Header**: Assistant title, `Sparkles` icon, Hindi Voice toggle switch (`Volume2` / `VolumeX`), close button.
- **Conversation Thread**:
  - Message bubbles from User (aligned right, solid glass container).
  - Message bubbles from Assistant (aligned left, frosted glass container with `Sparkles` badge).
- **Interactive Option Chips / Guided Buttons**:
  - Rendered beneath assistant responses (e.g., `[ Record Payment ]`, `[ Add Credit ]`, `[ View Rahul's Khata ]`, `[ Create Bill ]`).
- **Input Bar**:
  - Text input with placeholder: `"Type or click below... e.g. Rahul ne 500 diye"`
  - Right action: `Send` icon button and optional mic icon.

### 3.2 Confirmation Modal Pattern (Safety First)
When a high-risk financial action (Payment or Credit) is parsed, the assistant **never** executes silently. It renders an inline Confirmation Card:

```
┌─────────────────────────────────────────────────────────┐
│ ⚠️  Confirm Transaction                                 │
├─────────────────────────────────────────────────────────┤
│ Customer:   Rahul Kumar (+91 98765 43210)               │
│ Action:     Record Payment (Jama)                       │
│ Amount:     ₹500.00                                     │
│ New Balance: ₹1,100 → ₹600                             │
├─────────────────────────────────────────────────────────┤
│  [ ✓ Confirm & Save ]        [ ✕ Cancel ]              │
└─────────────────────────────────────────────────────────┘
```

---

## 4. Interaction States: Loading, Error, Empty & Success

### 4.1 Loading States
- **Skeleton Loaders**: Frosted skeleton bars with subtle shimmer animations matching the `rounded-xl` geometry.
- **No Full-Screen Blocking Spinners**: Micro-spinners inside button icons (`Loader2` spinning icon) during async operations to maintain UI context.

### 4.2 Error States
- **Form Validation**: Inline frosted warning pill below the input with `AlertCircle` icon (e.g. `"Please enter a valid 10-digit mobile number"`).
- **Network / Sync Failure**: Non-intrusive floating top banner: `Offline - Changes will sync when online` (`WifiOff` icon).

### 4.3 Empty States
- Clean, centered monochrome card with a glass squircle icon (`size-12`), clear bold title, helpful subtitle, and a single primary action button (e.g., `No Customers Found -> [ + Add Your First Customer ]`).

### 4.4 Success States & Voice Feedback
- **Visual**: Subtle checkmark pulse animation (`CheckCircle2` icon) + Auto-dismissing Toast notification.
- **Voice (Optional)**: Browser speech synthesis plays a natural Hindi confirmation:  
  *"Rahul Kumar ka paanch sau rupaye jama darj kar liya gaya hai."*

---

## 5. PWA & Installation UX

1. **Install Prompt Banner**:
   - Detects `beforeinstallprompt` event.
   - Renders a floating frosted bottom pill:  
     `"Install DukaanKhata App on your phone for faster access [ Install App ]"`
2. **Offline Support**:
   - Visual status dot in top header: Green (Online), Muted Gray (Offline cache active).
   - Core cached assets allow browsing existing records even when mobile connectivity drops at the counter.
