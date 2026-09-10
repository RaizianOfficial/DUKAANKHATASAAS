# Dukaan Assistant — Conversational Engine Specification (ASSISTANT.md)

> **Document Status**: Approved Baseline  
> **Document Authority**: #4 (Defines Natural Language Parser, Entity Extraction, Grammar Rules, Confirmation Engine, and Voice Templates)

---

## 1. Purpose & Core Philosophy

The **Dukaan Assistant** is a purpose-built conversational interface that acts as the shopkeeper's virtual counter assistant. It enables fast, hands-free or quick-typed operations using natural Hindi/Hinglish phrasing commonly used in Indian retail markets.

### The Zero-Hallucination & Safety Principle
1. **Deterministic Rule Engine (MVP)**: The MVP does NOT connect to external LLMs, eliminating hallucinated numbers, incorrect customer matches, or random database mutations.
2. **Strict Financial Confirmation**: Any intent modifying customer balances (`RECORD_PAYMENT`, `ADD_CREDIT`, `CREATE_BILL`) MUST present a structured confirmation card requiring explicit shopkeeper approval.
3. **Never Guess Missing Financial Data**: If a shopkeeper says *"Rahul ka payment likho"* without specifying the amount, the assistant NEVER assumes an amount. It immediately prompts: *"Kitne rupaye ka payment record karna hai?"*.
4. **Contextual Guided Button Fallbacks**: When parsing confidence is low, the assistant renders relevant quick-action chips rather than failing silently.

---

## 2. Supported Intent Taxonomy

| Intent Code | Category | Description | Safety Confirmation Required? |
| :--- | :--- | :--- | :--- |
| `RECORD_PAYMENT` | Financial Mutation | Record cash/UPI payment received (*Jama*) | **YES (Mandatory)** |
| `ADD_CREDIT` | Financial Mutation | Record new debt given to customer (*Udhaar*) | **YES (Mandatory)** |
| `CREATE_BILL` | Billing Action | Open billing drawer with pre-filled customer/item | **YES (Before Finalizing)** |
| `GET_CUSTOMER` | Read / Lookup | Search customer profile & contact details | No |
| `GET_LEDGER` | Read / Lookup | Open customer khata & show running balance | No |
| `GET_TODAY_SALES` | Read / Analytics | Summarize today's sales, bills, and collections | No |
| `SEND_STATEMENT` | Communication | Trigger pre-filled WhatsApp statement share | **YES (Confirmation Modal)** |
| `UPDATE_CUSTOMER`| Management | Edit customer phone, address, or details | **YES (Form Confirmation)** |

---

## 3. Hinglish & Hindi Keyword Dictionary

### 3.1 Intent Trigger Dictionaries

```typescript
export const INTENT_KEYWORDS = {
  RECORD_PAYMENT: [
    'jama', 'payment', 'diye', 'pay kiya', 'paise diye', 'bhar diye', 
    'rupaye diye', 'vasool', 'received', 'jama karo', 'payment add'
  ],
  ADD_CREDIT: [
    'udhaar', 'baaki', 'likho', 'credit', 'khate me dalo', 'naam pe likho', 
    'baaki likho', 'udhar', 'add credit', 'udhaar diya'
  ],
  CREATE_BILL: [
    'bill', 'parchi', 'memo', 'cash memo', 'invoice', 'bana do', 
    'bill banao', 'bill create', 'parchi banao'
  ],
  GET_LEDGER: [
    'khata', 'hisab', 'ledger', 'balance', 'kitna baaki', 'hisab dikhao', 
    'khata dikhao', 'kitna bacha', 'outstanding'
  ],
  GET_CUSTOMER: [
    'customer', 'phone', 'number', 'details', 'dhundo', 'profile', 
    'kaha rehta hai', 'mobile number'
  ],
  GET_TODAY_SALES: [
    'aaj ki sale', 'today sale', 'aaj kitna bika', 'aaj ka hisab', 
    'total sale', 'aaj ki kamai', 'din bhar ka hisab'
  ],
  SEND_STATEMENT: [
    'statement', 'whatsapp', 'hisab bhejo', 'reminder', 'message bhejo', 
    'statement bhejo', 'whatsapp karo'
  ]
};
```

### 3.2 Currency & Entity Matchers
- **Amount Regex**: `/(?:₹|rs\.?|rupaye|rupee|inr)?\s*(\d+(?:,\d+)*(?:\.\d{1,2})?)\s*(?:₹|rs\.?|rupaye|rupee|/-)?/i`
- **Customer Name Extraction**: Strips stop words (`ka`, `ke`, `ki`, `ko`, `ne`, `se`, `par`, `pe`, `naam`, `account`) and extracts nominal words matched against the shop's active customer index using Levenshtein fuzzy distance ($> 0.8$ match threshold).

---

## 4. Intent Parsing & State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> UserInputReceived: Shopkeeper speaks or types command
    UserInputReceived --> Parsing: Execute Intent Classifier & Entity Extractor
    
    state Parsing {
        [*] --> MatchIntent
        MatchIntent --> ExtractEntities
        ExtractEntities --> CheckCompleteness
    }

    CheckCompleteness --> CompleteReady: All required fields present
    CheckCompleteness --> MissingFields: Missing Amount or Customer
    CheckCompleteness --> LowConfidence: Unknown / ambiguous phrase

    MissingFields --> ClarificationPrompt: Ask specific question + Option Chips
    ClarificationPrompt --> UserInputReceived: Shopkeeper replies

    LowConfidence --> FallbackMenu: Render contextual suggestions
    FallbackMenu --> UserInputReceived: Shopkeeper taps chip

    CompleteReady --> RenderConfirmationModal: Display summary & confirm button
    RenderConfirmationModal --> ExecuteServiceAction: Shopkeeper taps [Confirm]
    RenderConfirmationModal --> Cancelled: Shopkeeper taps [Cancel]

    ExecuteServiceAction --> DatabaseSuccess: ACID write in Postgres
    DatabaseSuccess --> VoiceFeedback: Trigger Hindi TTS output
    VoiceFeedback --> Idle
```

---

## 5. Concrete Action Schemas

### 5.1 Action Schema: `RECORD_PAYMENT`
```json
{
  "action": "RECORD_PAYMENT",
  "payload": {
    "customerId": "cuid_customer_rahul_123",
    "customerName": "Rahul Kumar",
    "amount": 500.00,
    "paymentMethod": "CASH",
    "notes": "Paid via counter cash"
  },
  "uiConfirmation": {
    "title": "Payment Record Karna Hai?",
    "message": "Kya aap Rahul Kumar ka ₹500 Jama (Payment) darj karna chahte hain?",
    "confirmLabel": "Haan, Jama Karein (₹500)",
    "cancelLabel": "Nahi, Radd Karein"
  },
  "voiceTemplate": "{customerName} ka ₹{amount} payment darj kar liya gaya hai, Sharma ji."
}
```

### 5.2 Action Schema: `ADD_CREDIT`
```json
{
  "action": "ADD_CREDIT",
  "payload": {
    "customerId": "cuid_customer_rahul_123",
    "customerName": "Rahul Kumar",
    "amount": 450.00,
    "notes": "Udhaar entry via assistant"
  },
  "uiConfirmation": {
    "title": "Udhaar Likhein?",
    "message": "Kya aap Rahul Kumar ke khate me ₹450 Udhaar jodhna chahte hain?",
    "confirmLabel": "Haan, Udhaar Likhein (₹450)",
    "cancelLabel": "Cancel"
  },
  "voiceTemplate": "{customerName} ke khate me ₹{amount} udhaar jodh diya gaya hai."
}
```

---

## 6. Real-World Conversation Scenarios & Test Suite

### Scenario A: Complete Payment Command
> **Shopkeeper**: *"Rahul ne 500 rupaye diye"*  
> **Assistant Parser**:
> - Intent: `RECORD_PAYMENT`
> - Entities: `{ customer: "Rahul", amount: 500 }`
> - Fuzzy Match: `"Rahul Kumar (+91 98765 43210)"`  
> **Assistant Response**:
> - Displays Confirmation Card: `[ Rahul Kumar | ₹500 Jama | Previous: ₹1,100 -> New: ₹600 ]`
> - Action Buttons: `[ ✓ Confirm & Save ]  [ ✕ Cancel ]`  
> *(Shopkeeper taps Confirm)*  
> **Voice Output**: *"Rahul Kumar ka 500 rupaye payment record kar diya gaya hai."*

---

### Scenario B: Missing Financial Information
> **Shopkeeper**: *"Rahul ka payment add karo"*  
> **Assistant Parser**:
> - Intent: `RECORD_PAYMENT`
> - Entities: `{ customer: "Rahul", amount: null }`  
> **Assistant Response**:
> - Message: *"Kitne rupaye ka payment record karna hai?"*
> - Quick Amount Chips: `[ ₹100 ] [ ₹200 ] [ ₹500 ] [ ₹1,000 ] [ Pura Baaki (₹1,100) ]`  
> > **Shopkeeper**: *(Taps `[ ₹500 ]` or types `500`)*  
> **Assistant Response**: Advances directly to Scenario A confirmation card.

---

### Scenario C: Ambiguous Multi-Match Customer
> **Shopkeeper**: *"Amit ka khata dikhao"*  
> **Assistant Parser**:
> - Intent: `GET_LEDGER`
> - Matches 2 customers: `Amit Sharma (+91 98111 11111)` & `Amit Verma (+91 98222 22222)`  
> **Assistant Response**:
> - Message: *"Aap kis Amit ka khata dekhna chahte hain?"*
> - Option Chips:
>   - `[ Amit Sharma (Baaki: ₹340) ]`
>   - `[ Amit Verma (Baaki: ₹1,200) ]`  
> *(Shopkeeper taps Amit Verma)* $\rightarrow$ Direct navigation to Amit Verma's Khata Ledger view.

---

### Scenario D: Daily Sales Query
> **Shopkeeper**: *"Aaj kitna sale hua?"*  
> **Assistant Parser**:
> - Intent: `GET_TODAY_SALES`  
> **Assistant Response**:
> - Renders Daily Summary Tile:
>   - `Today's Bills`: 14 Bills
>   - `Total Sales Volume`: ₹12,450.00
>   - `Cash Collected`: ₹9,200.00
>   - `Udhaar Given`: ₹3,250.00
> - Guided Buttons: `[ View Detailed Report ]  [ Share Day Summary ]`  
> **Voice Output**: *"Aaj kul baarah hazaar char sau pachas rupaye ki sale hui hai, Sharma ji."*

---

### Scenario E: Unrecognized Input / Low Confidence Fallback
> **Shopkeeper**: *"Dukaan band karni hai"*  
> **Assistant Parser**:
> - Intent: `UNKNOWN` (Confidence $< 0.4$)  
> **Assistant Response**:
> - Message: *"Maaf kijiye, main yeh samajh nahi paaya. Aap inme se kya karna chahte hain?"*
> - Contextual Action Chips:
>   - `[ Aaj Ki Total Sale Dekhein ]`
>   - `[ Naya Bill Banayein ]`
>   - `[ Payment Record Karein ]`
>   - `[ Khata / Udhaar Check Karein ]`

---

## 7. Voice Feedback Generation Templates

| Event | TTS Script (Hindi) |
| :--- | :--- |
| **Payment Recorded** | `"{customerName} ka {amount} rupaye payment darj kar liya gaya hai."` |
| **Credit Added** | `"{customerName} ke khate me {amount} rupaye udhaar likh diya gaya hai."` |
| **Bill Generated** | `"Bill number {billNumber}, {amount} rupaye ka taiyaar hai."` |
| **Today's Sales** | `"Aaj kul {amount} rupaye ki sale hui hai, Sharma ji."` |
| **Statement Sent** | `"{customerName} ko WhatsApp statement link bhej diya gaya hai."` |
