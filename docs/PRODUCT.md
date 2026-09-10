# DukaanKhata — Product Specification (Source of Truth)

> **Document Status**: Approved Baseline  
> **Document Authority**: #1 (Defines Product Scope, Core Loops, Business Rules, and MVP Boundaries)

---

## 1. Product Vision & Mission

**DukaanKhata** is an installable Progressive Web Application (PWA) built specifically for local Indian micro and small retail shopkeepers (general stores/kirana, medical stores/pharmacies, hardware shops, local apparel). It replaces traditional physical paper notebooks (*bahi-khata*) with a lightning-fast, digital credit ledger combined seamlessly with frictionless digital cash memo generation, customer history management, and a guided conversational Shop Assistant (*Dukaan Assistant*).

### Mission
To eliminate bookkeeping errors, accelerate billing at crowded shop counters, and automate payment tracking without requiring tech literacy or complex accounting knowledge from local shopkeepers.

---

## 2. Problem Statement & Market Reality

1. **Notebook Inefficiencies & Dispute Risks**: Shopkeepers record credit (*udhaar*) manually in paper notebooks. Pages tear, handwriting causes disputes, and calculating customer totals requires manual addition prone to calculation errors.
2. **Disconnected Billing and Ledger**: When a customer buys items on credit, shopkeepers either write a paper receipt OR log the credit in a ledger. They rarely have a unified system where a digital cash memo immediately links to the customer's balance.
3. **Complex Enterprise SaaS Friction**: Existing accounting and ERP software are overly complex, cluttered with complex GST ledgers, multi-warehouse inventory, and enterprise jargon that overwhelms a busy single-counter shopkeeper.
4. **Counter Rush Constraints**: A shopkeeper serving customers during peak hours has 10 to 30 seconds per interaction. Any system requiring multiple nested menus, slow page transitions, or arbitrary balance typing will fail in real-world retail counters.

---

## 3. Target Users & Personas

### Primary Persona: *The Busy Local Shopkeeper (e.g., Sharma Ji)*
- **Demographics**: Tier 1, 2, and 3 Indian retailers operating standalone counters (Kirana, Chemist, Stationery, Hardware).
- **Tech Comfort**: Uses WhatsApp, YouTube, and UPI apps (PhonePe/Google Pay/Paytm) daily. Uncomfortable with complex enterprise software or English-only technical accounting menus.
- **Operating Environment**: Fast-paced counter, one hand frequently occupied, intermittent network, varying device sizes (budget smartphones to counter desktop/laptop).
- **Core Motivation**: Quick billing, zero mathematical errors, clear outstanding balance visibility, instant WhatsApp statement sharing, and fast udhaar collection.

---

## 4. Core Value Proposition & Product Principles

### The Core Loop
$$\text{BILL} \longrightarrow \text{KHATA} \longrightarrow \text{PAYMENT} \longrightarrow \text{CUSTOMER HISTORY} \longrightarrow \text{ASSISTANT}$$

### Product Principles
1. **Speed Over Complexity**: Every core action (create bill, log payment, search ledger) must complete in $\le 3$ taps or keystrokes.
2. **Zero Arbitrary Balance Edits**: Balances are mathematical projections of ledger events. You never "type in a new balance"; you record a transaction (Credit or Payment).
3. **High-Contrast Clarity**: High readability Minimal Monochrome Glass UI ensures instant scannability even in bright sunlight or dim shop corners.
4. **Conversational Affordance Without AI Hallucinations**: The Shop Assistant uses deterministic rule-based intent parsing for absolute reliability, providing clear guided button fallbacks.
5. **Installable & Responsive PWA**: First-class experience on mobile browsers (Add to Home Screen) as well as desktop counter screens.

---

## 5. MVP Scope Boundaries

### In-Scope (MVP Must-Haves)
- **Authentication & Shop Onboarding**: Secure shop registration, shopkeeper mobile/email sign-in, shop name, phone, address, and digital memo footer notes.
- **Operational Dashboard**: Real-time summary of today's sales, bills created, total customer outstanding, total active customers, quick action triggers.
- **Instant Digital Billing**: Add/select customer, select/enter products, quantity, unit price, item discount, bill-level discount, auto-total calculation, payment mode (Cash, UPI, Credit/Udhaar, Split), digital bill generation, PDF download, print, WhatsApp share link.
- **Digital Khata (Ledger)**: Real-time customer balance derived from immutable transaction ledger (`CREDIT` vs `PAYMENT`), full audit trail, running balances, date filtering, statement PDF/WhatsApp generation.
- **Customer Management**: Customer profile (Name, Mobile, optional address/note), total outstanding display, chronological timeline of bills, payments, and credit entries.
- **Lightweight Product Catalog**: Quick product creation (Name, Price, optional SKU/Purchase price/GST rate) purely for accelerating line-item billing autocomplete.
- **Operational Reports**: Today's summary, date-range sales total, total credit given, total payment collected, net outstanding delta.
- **Rule-Based Shop Assistant**: Deterministic intent parser for Hinglish/English shopkeeper phrases, action execution, safety confirmation modals, guided quick-action chips, browser-based Hindi TTS voice confirmations.
- **PWA Shell**: Web app manifest, service worker for caching shell assets, mobile standalone mode, offline indicator.

### Explicitly Out-of-Scope (Excluded from MVP)
- ❌ Full double-entry general ledger accounting & journal vouchers.
- ❌ Automated multi-tier GST filing (GSTR-1/3B exports) or tax audit suites.
- ❌ Advanced multi-warehouse inventory, batch tracking, expiry date tracking, or purchase order workflows.
- ❌ Employee payroll, attendance, or multi-role staff permissions.
- ❌ Multi-branch or multi-store consolidated accounting.
- ❌ Pharmacy/Medical specific records (prescriptions, patient diagnosis, drug schedules, doctor directories).
- ❌ External LLM dependencies (OpenAI/Anthropic APIs) for the initial intent parser (must remain deterministic).
- ❌ Native Android (.apk) / iOS (.ipa) compiled binary builds (PWA only).

---

## 6. Core Product Modules & Requirements

### Module 1: Dashboard
- **Metrics Displayed**:
  - `Today's Sales` (₹): Sum of all paid cash/UPI bills + new credit bills created today.
  - `Bills Generated`: Count of bills created today.
  - `Total Outstanding` (₹): Net sum of all customer ledger debit balances across the shop.
  - `Total Customers`: Count of active customer records.
- **Quick Action Bar**:
  - `+ New Bill` (Primary shortcut)
  - `Record Payment` (Direct ledger credit entry)
  - `+ Add Customer` (Direct modal trigger)
- **Recent Activity Feed**: Real-time list of last 10 activities (Bill #104 issued, Rahul Kumar paid ₹500, etc.).

### Module 2: Billing & Digital Cash Memo
- **Customer Association**: Auto-complete search by Name or Mobile number; inline "Quick Add Customer" if non-existent.
- **Line Items**: Instant search from saved products or free-form item entry; unit price auto-fill, dynamic quantity multiplier, line discount.
- **Bill Calculation**:
  $$\text{Subtotal} = \sum (\text{Price} \times \text{Qty} - \text{ItemDiscount})$$
  $$\text{Grand Total} = \text{Subtotal} - \text{BillDiscount}$$
- **Payment Method Toggles**:
  - `Paid (Cash / UPI)`: Generates paid bill receipt; does not increase customer khata outstanding.
  - `Credit (Udhaar)`: Generates credit bill; **automatically writes a `CREDIT` transaction to the customer's ledger**, updating outstanding balance in real time.
  - `Split Payment`: Allows partial upfront payment (e.g. ₹200 Paid, ₹300 Credit). Automatically creates a `CREDIT` for the remaining balance.
- **Output Formats**:
  - Digital Web Cash Memo (Shareable URL or WhatsApp text format).
  - Print-ready clean 80mm POS slip or standard A4/A5 PDF.

### Module 3: Digital Khata (Customer Ledger)
- **Customer Directory**: Ranked by highest outstanding amount, search by Name or Phone.
- **Ledger Ledger View**:
  - Displays Running Balance calculated strictly as $\sum \text{Credits} - \sum \text{Payments}$.
  - Chronological transaction list with date, bill reference (if attached), transaction type, amount, and resulting balance.
- **Payment Entry**: Shopkeeper selects payment method (Cash, UPI, Bank Transfer), enters amount, date, optional note, and hits Confirm.
- **Statement Sharing**: Formats a WhatsApp-friendly message:  
  *"Namaste [Customer Name], aapka [Shop Name] me kul baaki balance ₹[Amount] hai. Statement link: [URL]"*

### Module 4: Customers
- **Data Points**: Full Name, Mobile Number (10 digits), Secondary Phone (optional), Address / Landmark (optional), Notes (optional).
- **Customer Detail Screen**: Summary card with outstanding amount, quick action buttons (`+ Record Payment`, `+ Give Credit`, `+ Create Bill`, `Send Statement`), and unified tabbed activity history (Bills, Ledger Transactions).

### Module 5: Products (Catalog for Quick Billing)
- **Data Points**: Name, Unit Selling Price (₹), Unit (pcs, kg, packet, box, strip, etc.), optional Purchase Price, optional SKU/Barcode, optional Tax/GST percentage.
- **Search & Quick Add**: Fast fuzzy matching during billing line item entry.

### Module 6: Reports & Summary
- **Daily / Custom Date Range Summary**:
  - Total Revenue Collected (Cash + UPI)
  - Total Credit (Udhaar) Disbursed
  - Total Outstanding Collected
  - Net Change in Store Outstanding
- **Export**: PDF Summary Report and CSV export.

### Module 7 & 8: Shop Assistant (Dukaan Assistant)
- **Purpose**: A floating / modal conversational interface providing hands-free or quick-typing shortcuts for high-frequency store actions.
- **Mechanism**: Rule-based deterministic intent recognition engine supporting Hinglish and English.
- **Supported Intents**:
  1. `CREATE_BILL`
  2. `RECORD_PAYMENT`
  3. `ADD_CREDIT`
  4. `GET_CUSTOMER`
  5. `GET_LEDGER`
  6. `UPDATE_CUSTOMER`
  7. `GET_TODAY_SALES`
  8. `SEND_STATEMENT`
- **Safety Guarantee**: The assistant never executes financial balance mutations without user verification if parameters are missing or ambiguous. Missing values prompt clarification dialogs.

### Module 9: Voice Feedback
- **Feedback Layer**: Web Speech Synthesis API executing Hindi voice responses upon transaction completion (e.g., *"Rahul Kumar ka ₹500 payment darj kar liya gaya hai."*).
- **Configuration**: Shopkeeper can toggle Voice Feedback ON / OFF in Settings with one tap.

### Module 10: Progressive Web App (PWA)
- Standalone app manifest (`manifest.json`), service worker caching the application shell, responsive mobile-first navigation bar, install prompt banner.

---

## 7. Core Workflows & Logic Maps

### Workflow 1: New Bill Generation (Paid vs Credit)
```mermaid
flowchart TD
    Start([Click '+ New Bill']) --> SelectCust[Search / Select Customer]
    SelectCust --> AddItems[Add Line Items & Set Prices]
    AddItems --> CalcTotal[Calculate Subtotal & Discount]
    CalcTotal --> PayChoice{Payment Type?}
    PayChoice -->|Full Paid| GenPaid[Mark Paid: Cash/UPI]
    PayChoice -->|Full Credit| GenCredit[Create Bill + Auto-post CREDIT to Khata]
    PayChoice -->|Split| GenSplit[Record Paid Portion + Post Remainder to Khata]
    GenPaid --> ViewBill[Display Digital Cash Memo]
    GenCredit --> ViewBill
    GenSplit --> ViewBill
    ViewBill --> Actions[Print / PDF / WhatsApp Share]
```

### Workflow 2: Payment Collection via Assistant
```mermaid
flowchart TD
    Shopkeeper([Speaks / Types: 'Rahul ne 500 diye']) --> Parser[Intent Parser]
    Parser --> IntentFound{Intent: RECORD_PAYMENT<br/>Customer: Rahul<br/>Amount: 500}
    IntentFound -->|Confirmatory Dialog| Modal[Display Confirmation Card]
    Modal --> ConfirmAction{Shopkeeper taps 'Confirm'}
    ConfirmAction -->|Yes| PostTxn[Execute Record Payment Action]
    PostTxn --> UpdateLedger[Ledger Updated + Balance Recalculated]
    UpdateLedger --> VoiceFeedback[Hindi TTS: 'Rahul Kumar ka 500 rupaye payment record ho gaya hai']
```

---

## 8. Success Criteria & Metrics for MVP

| Metric | Target Goal | Measurement Method |
| :--- | :--- | :--- |
| **Billing Speed** | $< 25\text{ seconds}$ per 3-item bill | Time from click `New Bill` to `Print/Share` |
| **Ledger Accuracy** | $100\%$ zero balance discrepancy | Automated invariant testing on derived transactions |
| **Assistant Resolution Rate** | $> 85\%$ standard Hinglish phrases | Intent parser benchmark suite |
| **PWA Performance** | Lighthouse PWA score $> 90$, FCP $< 1.2\text{s}$ | Chrome Lighthouse Audit |
| **Zero Data Loss** | ACID transaction safety | PostgreSQL atomic transactions on Billing & Ledger |
