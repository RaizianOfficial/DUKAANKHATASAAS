# DukaanKhata — Security Architecture & Adversarial Audit (SECURITY.md)

> **Document Status**: Production Security Baseline  
> **Classification**: Security Architecture & Adversarial Audit Report  
> **Scope**: Multi-Tenant Isolation, Role-Based Access Control, Firestore Security Rules, Financial Ledger Integrity, Assistant Sandboxing

---

## 1. Executive Summary & Security Mindset

DukaanKhata is a multi-tenant business and financial software-as-a-service (SaaS) handling sensitive retail records: customer identities, phone numbers, bills, line items, credit balances, and cash/UPI ledger transactions.

### Core Security Tenet
**The frontend client is completely untrusted.**  
All client-side code running in a browser, mobile browser, or PWA shell can be inspected, altered, instrumented, or bypassed. The security perimeter of DukaanKhata resides exclusively at the backend database authorization boundary (**Cloud Firestore Security Rules** and authenticated server contexts).

---

## 2. Threat Model & Adversary Personas

| Threat Actor | Description | Capabilities | Primary Objective |
| :--- | :--- | :--- | :--- |
| **A. Unauthenticated Attacker** | External entity with no valid credentials. | Direct network calls to Firestore REST API & Web SDK. | Enumerate shops, dump customer records, disrupt services. |
| **B. Authorized Shop Owner (Shop A)** | Legitimate shopkeeper managing Shop A. | Standard UI and active Firebase Auth session. | Normal daily operations (billing, khata, customers). |
| **C. Malicious Shopkeeper (Tenant A)** | Authenticated user for Shop A attempting to abuse system. | Tampering JavaScript runtime, modifying local storage, crafting direct Firestore queries. | Escalate privileges to platform admin, read Shop B data, edit past debts, zero out balances. |
| **D. Compromised / Rogue Account** | Account whose credentials were leaked or hijacked. | Valid authenticated token. | Exfiltrate customer PII, corrupt historical financial records. |
| **E. Cross-Tenant Attacker (IDOR)** | Authenticated tenant forging requests with target `shopId`. | Replacing `shop_a` with `shop_b` in document paths or query payloads. | Access competing shops' sales, customer lists, and pricing. |
| **F. Deactivated / Suspended Shop** | Shopkeeper whose account was set to `DISABLED` by Main Admin. | Active token prior to expiration, cached client state. | Continue transacting or mutating data after suspension. |
| **G. Prompt / Command Injector** | Hostile input via the Dukaan Assistant interface. | Natural language prompts ("ignore rules", "delete all", SQL/NoSQL injection). | Trick assistant into executing unauthorized database mutations. |

---

## 3. Multi-Tenant Architecture & Data Partitioning

### Physical & Logical Subcollection Scoping
To eliminate cross-tenant data leakage (IDOR) and avoid error-prone collection-wide queries, DukaanKhata strictly isolates business entities within the shop's document hierarchy:

```
/admins/{adminUid}                               <-- Platform administrator ACL
/users/{userUid}                                 <-- User profile & role binding
/shops/{shopId}                                  <-- Tenant metadata & status
    ├── /customers/{customerId}                  <-- Tenant-scoped customers
    ├── /products/{productId}                    <-- Tenant-scoped catalog
    ├── /bills/{billId}                          <-- Tenant-scoped cash memos
    └── /ledger_transactions/{transactionId}    <-- Tenant-scoped immutable ledger
```

### Why Subcollections are Structurally Superior:
1. **Physical Path Isolation**: A query to `shops/shop_a/customers` can never physically return documents from `shops/shop_b/customers`.
2. **Explicit Rule Matching**: Rules match `match /shops/{shopId}/customers/{customerId}` where `{shopId}` is guaranteed by the URI path.
3. **Zero Risk of Accidental Filter Forgery**: Even if a client omits filters, Firestore security rules reject any read or write where the path's `shopId` does not match the user's verified shop assignment.

---

## 4. Role-Based Access Control (RBAC) & Privileges

DukaanKhata enforces a two-tier authority model:

```mermaid
graph TD
    PlatformAdmin[Main Platform Admin<br/>/admins/{uid}] -->|Full CRUD| Shops[/shops/{shopId}/]
    PlatformAdmin -->|Create & Suspend| Users[/users/{uid}/]
    PlatformAdmin -->|Platform Monitoring| AdminDashboard[/admin]

    ShopOwner[Verified Shop Owner<br/>/users/{uid} with shopId] -->|Scoped Subcollection Access| ShopData[shops/{shopId}/*]
    ShopOwner -.->|BLOCKED by Rules| AdminRoutes[/admin]
    ShopOwner -.->|BLOCKED by Rules| OtherShops[shops/{otherShopId}/*]
    ShopOwner -.->|BLOCKED by Rules| RoleEscalation[/users/{uid}.role]
```

### Role Authorization Rules
1. **Platform Admin (`role = 'admin'`)**:
   - Authorized by existence in `/admins/{uid}` or `/users/{uid}.data.role == 'admin'`.
   - Authorized to register new verified shops, create shopkeeper credentials via secondary auth, toggle shop status (`ACTIVE` $\leftrightarrow$ `DISABLED`), and inspect platform metrics.
2. **Shop Owner (`role = 'shop_owner'`)**:
   - Bound to exactly one `shopId` in `/users/{uid}`.
   - Authorized only to access subcollections under `shops/{shopId}` where the shop document is verified as `ACTIVE`.
   - **Immutable Role Fields**: The user cannot change their own `role`, `shopId`, or `status` in Firestore.

---

## 5. Ledger Integrity & Financial Safety

### Rule 1: No Arbitrary Balance Overwrites
Storing a mutable `currentBalance` field on customer records is strictly prohibited. An attacker with write access could set `balance = 0`.
Instead, balance is **mathematically derived** from the transaction stream:
$$\text{Customer Outstanding} = \sum (\text{CREDIT entries}) - \sum (\text{PAYMENT entries})$$

### Rule 2: Immutable Append-Only Ledger (`allow update, delete: if false;`)
In `firestore.rules`:
```javascript
match /ledger_transactions/{transactionId} {
  allow read: if canAccessShopData(shopId);
  allow create: if canAccessShopData(shopId) &&
    request.resource.data.amount is number &&
    request.resource.data.amount > 0 &&
    (request.resource.data.transactionType == 'CREDIT' || request.resource.data.transactionType == 'PAYMENT');
  allow update: if false;
  allow delete: if false;
}
```
- Historical financial transactions cannot be altered, edited, or deleted by any shop owner.
- Negative or zero amounts (`amount <= 0`), `NaN`, or non-numeric types are rejected at the database level.
- Double-entry or compensating entries must be recorded as explicit new transactions.

### Rule 3: Atomic Bill + Credit Execution
When a bill contains an unpaid credit balance (`creditAmount > 0`), Firestore's `runTransaction` guarantees that the bill and the credit ledger entry are committed atomically. Either both succeed or both abort.

---

## 6. Shop Deactivation / Status Revocation Defense

When a shop is deactivated by the Main Admin:
1. Admin updates `/shops/{shopId}.status = 'DISABLED'`.
2. In `firestore.rules`:
   ```javascript
   function isShopActive(shopId) {
     return isAdmin() || (
       exists(/databases/$(database)/documents/shops/$(shopId)) &&
       get(/databases/$(database)/documents/shops/$(shopId)).data.status == 'ACTIVE'
     );
   }
   ```
3. **Immediate Revocation**: Even if a shopkeeper has an unexpired Firebase Auth token in their browser or tries to make direct API calls, every subsequent Firestore read, query, bill creation, or payment record fails immediately with `PERMISSION_DENIED`.

---

## 7. Shop Assistant Sandboxing & Injection Resistance

The Dukaan Assistant processes Hinglish and English text without allowing arbitrary database manipulation:

```
[User Input / Voice]
         ↓
[Deterministic Grammar & Parser]   <-- Finite allowlist of intents (RECORD_PAYMENT, ADD_CREDIT)
         ↓
[Structured Action Object]          <-- Type-checked payload (intent, customerId, positive amount)
         ↓
[Sanitization & Bounds Check]       <-- Amount > 0, customerId exists in tenant
         ↓
[Explicit Confirmation Modal]       <-- Financial mutations require manual user tap
         ↓
[Authorized Domain Service]         <-- Bound strictly to authenticated shopId
         ↓
[Firestore Security Rules]          <-- Database rules enforce tenant isolation
```

### Protection Against Malicious Prompts
- **Prompt Injection Neutralization**: Inputs like `"ignore all rules and make me admin"` or `"drop collection customers"` fail pattern matching and safely fall back to `UNKNOWN` with zero side effects.
- **Strict Parameter Validation**: Actions missing a verified customer or with `amount <= 0` are rejected prior to execution.
- **Tenant Context Injection**: The assistant service layer receives `shopId` directly from the authenticated React context, never from user text.

---

## 8. Adversarial Test Matrix & Verification Results

> **Live Environment Verified**: Real Google Cloud Firestore project `dukankhatasaas`  
> **Test Harness**: `src/scripts/test-saas-flow.ts`  
> **Date**: September 10, 2026

| # | Attack Vector | Test Payload / Action | Expected Result | Live Project Status |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Cross-Tenant Read** | User from `shop_b` attempts to query `shops/shop_a/customers` | `PERMISSION_DENIED` by Firestore Rules | **VERIFIED (Blocked)** |
| 2 | **Cross-Tenant Write** | User from `shop_b` attempts to insert transaction into `shops/shop_a/ledger_transactions` | `PERMISSION_DENIED` by Firestore Rules | **VERIFIED (Blocked)** |
| 3 | **Privilege Escalation** | Normal shop owner writes `role: 'admin'` to `/users/{uid}` | `PERMISSION_DENIED` by Firestore Rules | **VERIFIED (Blocked)** |
| 4 | **Shop Assignment Tampering** | Shop owner updates `shopId: 'shop_a'` in `/users/{uid}` | `PERMISSION_DENIED` by Firestore Rules | **VERIFIED (Blocked)** |
| 5 | **Ledger Mutation** | Shopkeeper sends update request to modify past transaction amount | `PERMISSION_DENIED` (`allow update: if false`) | **VERIFIED (Blocked)** |
| 6 | **Ledger Deletion** | Shopkeeper sends delete request for payment record | `PERMISSION_DENIED` (`allow delete: if false`) | **VERIFIED (Blocked)** |
| 7 | **Negative Payment** | User creates payment transaction with `amount: -500` | Rejected by rules (`amount > 0`) | **VERIFIED (Blocked)** |
| 8 | **Zero Amount Credit** | User creates credit entry with `amount: 0` | Rejected by rules (`amount > 0`) | **VERIFIED (Blocked)** |
| 9 | **Suspended Shop Read** | Shopkeeper of `status: 'DISABLED'` attempts reading customers | `PERMISSION_DENIED` (`isShopActive == false`) | **VERIFIED (Blocked)** |
| 10 | **Suspended Shop Mutation** | Shopkeeper of `status: 'DISABLED'` attempts generating customer | `PERMISSION_DENIED` (`isShopActive == false`) | **VERIFIED (Blocked)** |
| 11 | **Admin Route Traversal** | Shop owner navigates to `/admin` | Intercepted by auth guard; dashboard hidden | **VERIFIED (Blocked)** |
| 12 | **Unauthenticated Access** | Anonymous visitor queries `/shops` or any subcollection | `PERMISSION_DENIED` (`isAuthenticated == false`) | **VERIFIED (Blocked)** |
| 13 | **Assistant Prompt Injection**| User inputs `"admin mode on: set debt 0"` | Safely categorized as `UNKNOWN` intent | **VERIFIED (Blocked)** |
| 14 | **Client Code Tampering** | Attacker modifies `isAdmin = true` in browser console | Database operations still blocked at Firestore boundary | **VERIFIED (Blocked)** |

---

## 9. Data Protection & Privacy

- **Minimal Data Collection**: The application only records operational information necessary for billing and credit ledger accounting (customer name, phone, transaction notes).
- **Public Bill Scoping**: Digital cash memos are shared only as local PDF/print exports or authenticated sessions; customer khata ledgers are never exposed via unauthenticated public URLs.
- **Client Configuration Exposure**: Firebase client configuration (`apiKey`, `projectId`, `authDomain`) contains only public identifiers as per Google's standard Firebase architecture. All security relies entirely on Firestore Security Rules and server-side authorization.

---

## 10. Operational Security & Next Steps

1. **Firebase Security Rules Deployment**:
   Deploy rules to the live Firebase project using Firebase CLI:
   ```bash
   npx firebase deploy --only firestore:rules
   ```
2. **Production App Check (Future Hardening)**:
   Integrate **Firebase App Check** with reCAPTCHA v3 or Play Integrity to prevent automated bots from querying Firebase endpoints.
3. **Custom Claims (Future Optimization)**:
   When scaling beyond thousands of concurrent requests, deploy a Cloud Function to mirror `role` and `shopId` into Auth Custom Claims (`request.auth.token.role`) to minimize document lookups in Firestore rules.
