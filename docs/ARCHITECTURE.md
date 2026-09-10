# DukaanKhata — Technical Architecture & Engineering Specification (ARCHITECTURE.md)

> **Document Status**: Approved Baseline  
> **Document Authority**: #3 (Defines Technical Architecture, Firestore Data Models, Ledger Math, Security Rules, and System Boundaries)

---

## 1. Technical Stack & Architectural Layers

```mermaid
graph TD
    Client[Vite + React SPA / PWA<br/>TypeScript, Tailwind CSS, shadcn/ui, Lucide React]
    Client -->|Firebase Web SDK v10+| FirebaseAuth[Firebase Authentication<br/>Phone OTP & Email/Password]
    Client -->|Realtime / Offline Persistence| Firestore[(Cloud Firestore Database)]
    Client -->|Bill PDF / Asset Storage| Storage[(Firebase Storage)]
    Client --> SpeechSynthesis[Web Speech Synthesis API - Hindi Voice]
    Client --> AssistantEngine[Deterministic Intent & Entity Parsing Engine]
    Firestore --> CloudFunctions[Firebase Cloud Functions<br/>PDF Gen, Aggregations & Reports]
    Client --> FirebaseHosting[Firebase Hosting + Service Worker PWA]
```

### Stack Components
- **Frontend Core**: React 18+ with TypeScript & **Vite** (Ultra-fast HMR, lean bundle, ES Modules)
- **Styling & Design System**: Tailwind CSS v3 with Minimal Monochrome Glass tokens + **shadcn/ui** (Radix UI primitives)
- **Iconography**: **Lucide React** (`1.5px` precision line icons)
- **Authentication**: **Firebase Authentication** (Phone OTP verification + optional Email/Password)
- **Database**: **Cloud Firestore** (NoSQL real-time document store with offline persistence & atomic batch/transactions)
- **Storage**: **Firebase Storage** (Digital cash memo PDFs, shop branding assets, statement exports)
- **Hosting & PWA**: **Firebase Hosting** with `vite-plugin-pwa` service worker caching (Standalone installable PWA)
- **Backend Logic / Serverless**: **Firebase Cloud Functions** (Node.js/TypeScript for secure server-side operations, PDF generation, and report aggregations)

---

## 2. Project Folder Structure (Vite + React + Firebase)

```
dukaankhata/
├── docs/                      # Source of truth specifications
│   ├── PRODUCT.md
│   ├── UX.md
│   ├── ARCHITECTURE.md
│   ├── ASSISTANT.md
│   └── DESIGN_SYSTEM.md
├── public/
│   ├── manifest.json          # PWA Manifest
│   ├── favicon.ico
│   └── icons/                 # PWA standalone icons (192x192, 512x512)
├── src/
│   ├── assets/                # Static assets, branding SVG
│   ├── components/            # Reusable React components
│   │   ├── assistant/         # Assistant drawer, chat bubble, confirmation cards
│   │   ├── billing/           # Line items grid, customer picker, payment selector, slip preview
│   │   ├── khata/             # Ledger timeline, payment modal, statement generator
│   │   ├── customers/         # Customer profile card, balance badges, history tab
│   │   ├── products/          # Product table, fast search bar, quick-add modal
│   │   ├── reports/           # Date range picker, metric tiles, export buttons
│   │   ├── layout/            # Sidebar, mobile bottom bar, header, PWA install prompt
│   │   └── ui/                # Glass cards, buttons, inputs, dialogs, badges (shadcn/ui)
│   ├── config/
│   │   └── firebase.ts        # Firebase app initialization (Auth, Firestore, Storage, Functions)
│   ├── context/               # Global React contexts
│   │   ├── AuthContext.tsx    # Auth state, current shop session
│   │   └── VoiceContext.tsx   # TTS speech synthesis state and toggle
│   ├── hooks/                 # Custom React hooks
│   │   ├── useShop.ts
│   │   ├── useCustomers.ts
│   │   ├── useBills.ts
│   │   ├── useLedger.ts
│   │   └── useAssistant.ts
│   ├── lib/                   # Utilities and helpers
│   │   ├── utils.ts           # Classnames merger (clsx + twMerge), currency formatting (₹)
│   │   ├── date.ts            # Indian locale date-time formatting
│   │   └── voice.ts           # SpeechSynthesis wrapper for Hindi voice
│   ├── services/              # Decoupled Firestore Domain Services
│   │   ├── auth.service.ts
│   │   ├── billing.service.ts # Atomic Firestore runTransaction for Bill + Ledger
│   │   ├── ledger.service.ts  # Derived balance math & transaction writes
│   │   ├── customer.service.ts
│   │   ├── product.service.ts
│   │   ├── report.service.ts
│   │   └── assistant/         # Controlled Assistant Engine
│   │       ├── parser.ts      # Rule-based regex/intent classifier (LLM-replaceable)
│   │       ├── validator.ts   # Structured action schema & bounds validation
│   │       ├── executor.ts    # Action dispatcher calling authorized domain services
│   │       └── grammar.ts     # Hinglish/English keywords and dictionaries
│   ├── types/                 # Shared TypeScript domain interfaces
│   │   ├── models.ts          # Customer, Product, Bill, LedgerTransaction, Shop, User
│   │   └── assistant.ts       # Intent types, Entity types, Action payloads
│   ├── App.tsx                # App root with routing & layout
│   ├── main.tsx               # React entrypoint
│   └── index.css              # Tailwind directives + Glassmorphism tokens
├── functions/                 # Firebase Cloud Functions (TypeScript)
│   ├── src/
│   │   ├── index.ts
│   │   └── reports.ts
│   ├── package.json
│   └── tsconfig.json
├── firestore.rules            # Security rules for multi-tenant isolation
├── storage.rules              # Storage bucket security rules
├── firebase.json              # Firebase Hosting & Functions config
├── vite.config.ts             # Vite configuration with PWA plugin
├── tailwind.config.js
└── package.json
```

---

## 3. Cloud Firestore Multi-Tenant Architecture & Subcollections

Cloud Firestore uses a multi-tenant document hierarchy partitioned by `shops/{shopId}` subcollections to ensure total tenant isolation, path-based security, and zero possibility of cross-tenant query leakage:

```mermaid
erDiagram
    ADMINS ||--o{ SHOPS : provisions
    SHOPS ||--o{ USERS : owns_credentials
    SHOPS ||--o{ CUSTOMERS : contains_subcollection
    SHOPS ||--o{ PRODUCTS : contains_subcollection
    SHOPS ||--o{ BILLS : contains_subcollection
    SHOPS ||--o{ LEDGER_TRANSACTIONS : contains_subcollection
    CUSTOMERS ||--o{ BILLS : receives
    CUSTOMERS ||--o{ LEDGER_TRANSACTIONS : owns
    BILLS ||--o| LEDGER_TRANSACTIONS : triggers

    ADMINS {
        string id PK
        string email
        timestamp createdAt
    }

    SHOPS {
        string id PK
        string name
        string ownerName
        string phone
        string ownerEmail
        string ownerUid
        string status "ACTIVE | DISABLED"
        string address
        string memoNotes
        string currency
        timestamp createdAt
        timestamp updatedAt
    }

    USERS {
        string id PK
        string email
        string phone
        string role "admin | shop_owner"
        string shopId FK
        string status "ACTIVE | DISABLED"
        timestamp createdAt
    }

    CUSTOMERS {
        string id PK
        string shopId FK
        string name
        string phone
        string address
        string notes
        timestamp createdAt
        timestamp updatedAt
    }

    PRODUCTS {
        string id PK
        string shopId FK
        string name
        number price
        string unit
        string sku
        number purchasePrice
        timestamp createdAt
        timestamp updatedAt
    }

    BILLS {
        string id PK
        string shopId FK
        string customerId FK
        string billNumber
        number subtotal
        number discount
        number grandTotal
        number paidAmount
        number creditAmount
        string paymentStatus
        string paymentMode
        array items
        timestamp billDate
        timestamp createdAt
    }

    LEDGER_TRANSACTIONS {
        string id PK
        string shopId FK
        string customerId FK
        string billId FK
        string transactionType "CREDIT | PAYMENT"
        number amount
        string paymentMethod
        string notes
        timestamp transactionDate
        timestamp createdAt
    }
```

### 3.1 Firestore Document Interfaces

#### 1. `shops/{shopId}`
```typescript
interface ShopDoc {
  id: string;               // e.g. "shop_1712345678"
  name: string;             // e.g. "Sharma Medical & General Store"
  ownerName: string;        // e.g. "Ramesh Sharma"
  phone: string;            // e.g. "+919876543210"
  ownerEmail: string;       // e.g. "sharma@medical.com"
  ownerUid: string;         // Firebase Auth UID of shopkeeper
  status: 'ACTIVE' | 'DISABLED';
  address?: string;
  memoNotes?: string;       // Footer note on cash memos
  currency: string;         // "INR" (₹)
  createdAt: string;
  updatedAt: string;
}
```

#### 2. `users/{userId}`
```typescript
interface UserDoc {
  id: string;               // Matches Firebase Auth UID
  email: string;
  phone?: string;
  role: 'admin' | 'shop_owner';
  shopId?: string;          // Assigned shopId (for shop_owner)
  status: 'ACTIVE' | 'DISABLED';
  createdAt: string;
}
```

#### 3. Subcollection: `shops/{shopId}/customers/{customerId}`
```typescript
interface CustomerDoc {
  id: string;
  shopId: string;           // Parent path match
  name: string;             // e.g. "Rahul Kumar"
  phone: string;            // e.g. "9876543210"
  address?: string;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### 4. `products/{productId}`
```typescript
interface ProductDoc {
  id: string;
  shopId: string;
  name: string;             // e.g. "Dolo 650 Strip"
  price: number;            // e.g. 30.00
  unit: string;             // "pcs", "strip", "box", "kg"
  sku?: string;
  purchasePrice?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### 5. `bills/{billId}`
```typescript
interface BillItem {
  productId?: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
}

interface BillDoc {
  id: string;
  shopId: string;
  customerId?: string;      // Optional for walk-in cash bills
  customerName: string;
  customerPhone?: string;
  billNumber: string;       // e.g. "BILL-2026-0042"
  subtotal: number;
  discount: number;
  grandTotal: number;
  paidAmount: number;
  creditAmount: number;
  paymentStatus: 'PAID' | 'CREDIT' | 'PARTIAL';
  paymentMode: 'CASH' | 'UPI' | 'CREDIT' | 'SPLIT';
  items: BillItem[];
  billDate: Timestamp;
  createdAt: Timestamp;
}
```

#### 6. `ledger_transactions/{transactionId}`
```typescript
interface LedgerTransactionDoc {
  id: string;
  shopId: string;
  customerId: string;
  billId?: string;          // Linked bill ID if generated from credit bill
  transactionType: 'CREDIT' | 'PAYMENT'; // CREDIT = Udhaar given (+), PAYMENT = Jama received (-)
  amount: number;
  paymentMethod?: 'CASH' | 'UPI' | 'BILL_CREDIT' | 'BANK_TRANSFER';
  notes?: string;
  transactionDate: Timestamp;
  createdAt: Timestamp;
}
```

---

## 4. Ledger Architecture & Immutable Transaction Model

### Why Balances are STRICTLY Derived
In Firestore, storing a manually editable `currentBalance` field on customer documents is strictly forbidden. It causes desync, race conditions, and audit loss. 

The customer's outstanding balance is mathematically computed from the immutable stream of transactions:

$$\text{Outstanding} = \sum (\text{CREDIT transactions}) - \sum (\text{PAYMENT transactions})$$

### Atomic Bill + Ledger Creation (`runTransaction`)
When a bill includes an unpaid credit amount (`creditAmount > 0`), Firestore's `runTransaction` ensures that both the `bills` document and the `ledger_transactions` document are created simultaneously:

```typescript
// services/billing.service.ts
import { db } from '@/config/firebase';
import { doc, runTransaction, serverTimestamp, collection } from 'firebase/firestore';

export async function createBillWithLedger(shopId: string, billData: CreateBillDTO) {
  return await runTransaction(db, async (transaction) => {
    const billRef = doc(collection(db, 'bills'));
    const billId = billRef.id;

    // 1. Prepare Bill Document
    const billPayload = {
      ...billData,
      id: billId,
      shopId,
      createdAt: serverTimestamp(),
      billDate: serverTimestamp(),
    };

    transaction.set(billRef, billPayload);

    // 2. If credit given, atomically post to ledger
    if (billData.creditAmount > 0 && billData.customerId) {
      const ledgerRef = doc(collection(db, 'ledger_transactions'));
      const ledgerPayload = {
        id: ledgerRef.id,
        shopId,
        customerId: billData.customerId,
        billId: billId,
        transactionType: 'CREDIT',
        amount: billData.creditAmount,
        paymentMethod: 'BILL_CREDIT',
        notes: `Bill #${billData.billNumber} credit entry`,
        transactionDate: serverTimestamp(),
        createdAt: serverTimestamp(),
      };

      transaction.set(ledgerRef, ledgerPayload);
    }

    return billId;
  });
}
```

---

## 5. Firebase Security Rules (Multi-Tenant Isolation)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to verify shop ownership
    function isShopOwner(shopId) {
      return request.auth != null && 
        (request.auth.uid == shopId || request.auth.token.shopId == shopId);
    }

    match /shops/{shopId} {
      allow read, write: if request.auth != null && request.auth.uid == shopId;
    }

    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /customers/{customerId} {
      allow read, write: if isShopOwner(resource.data.shopId) || 
                            isShopOwner(request.resource.data.shopId);
    }

    match /products/{productId} {
      allow read, write: if isShopOwner(resource.data.shopId) || 
                            isShopOwner(request.resource.data.shopId);
    }

    match /bills/{billId} {
      allow read, write: if isShopOwner(resource.data.shopId) || 
                            isShopOwner(request.resource.data.shopId);
    }

    match /ledger_transactions/{transactionId} {
      allow read, write: if isShopOwner(resource.data.shopId) || 
                            isShopOwner(request.resource.data.shopId);
    }
  }
}
```

---

## 6. Shop Assistant & Controlled Action/Service Layer

The Dukaan Assistant **NEVER** manipulates Firestore directly from raw user text. All operations follow a strict, decoupled pipeline:

```mermaid
flowchart TD
    A[User Input / Voice] --> B[Intent Parser<br/>Deterministic / LLM Replaceable]
    B --> C[Structured Action Object]
    C --> D[Validation Layer<br/>Bounds & Type Checking]
    D --> E{High-Risk or Missing Data?}
    E -->|Yes| F[UI Confirmation Modal / Clarification Prompt]
    F -->|User Confirms| G[Authorized Domain Service]
    E -->|No| G
    G --> H[Firestore Database / Cloud Function]
    H --> I[Result Object]
    I --> J[UI Update + Web Speech Hindi TTS]
```

### Controlled Execution Pipeline
1. **User Input**: Shopkeeper types or speaks (e.g. *"Rahul ne 500 diye"*).
2. **Intent Parser (`parser.ts`)**: Pure deterministic classifier extracting `{ intent: "RECORD_PAYMENT", customer: "Rahul", amount: 500 }`.
3. **Structured Action**: Creates a type-safe `AssistantAction` object.
4. **Validation (`validator.ts`)**: Verifies amount $> 0$, verifies customer exists in the shop's index.
5. **Confirmation**: If mutation is financial, displays an explicit modal.
6. **Authorized Service (`ledger.service.ts`)**: Calls Firestore SDK with the active authenticated `shopId`.
7. **Result & Feedback**: Triggers UI balance updates and speaks Hindi voice confirmation.

### Modular LLM-Ready Interface
The parser boundary is defined purely as:
```typescript
export interface ParsedIntentResult {
  intent: AssistantIntent;
  confidence: number;
  entities: {
    customerName?: string;
    customerId?: string;
    amount?: number;
    paymentMode?: string;
  };
  requiresConfirmation: boolean;
  missingParameters: string[];
}
```
In future phases, an LLM API can be plugged directly into `parser.ts` without modifying validation rules, security checks, or Firestore domain services.

---

## 7. Web Speech Synthesis (Hindi Voice) Layer

```typescript
// lib/voice.ts
export class VoiceService {
  private static synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  public static speak(text: string, enabled: boolean = true): void {
    if (!this.synth || !enabled) return;

    this.synth.cancel(); // Abort previous speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = this.synth.getVoices();
    const hindiVoice = voices.find(v => v.lang.includes('hi') || v.lang.includes('IN'));
    if (hindiVoice) utterance.voice = hindiVoice;

    this.synth.speak(utterance);
  }
}
```

---

## 8. PWA Caching Strategy with `vite-plugin-pwa`

```typescript
// vite.config.ts (PWA configuration snippet)
import { VitePWA } from 'vite-plugin-pwa';

export const pwaConfig = VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'DukaanKhata - Smart Digital Khata & Billing',
    short_name: 'DukaanKhata',
    description: 'Digital Khata, Cash Memos, and Shop Assistant for Indian Retailers',
    theme_color: '#09090B',
    background_color: '#09090B',
    display: 'standalone',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'firestore-cache',
          networkTimeoutSeconds: 3,
        }
      }
    ]
  }
});
```
