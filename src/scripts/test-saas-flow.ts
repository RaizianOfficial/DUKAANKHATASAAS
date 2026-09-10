import fs from 'fs';
import path from 'path';

// Automatically load variables from .env
try {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...rest] = trimmed.split('=');
        if (key && rest.length > 0) {
          process.env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
        }
      }
    });
  }
} catch {}

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  collection,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

import { ShopService } from '../services/firebase/shop.service';
import { CustomerService } from '../services/firebase/customer.service';
import { ProductService } from '../services/firebase/product.service';
import { BillingService } from '../services/firebase/billing.service';
import { LedgerService } from '../services/firebase/ledger.service';

async function runTests() {
  console.log('\n=============================================================');
  console.log('STARTING DUKAANKHATA REAL MULTI-TENANT & SECURITY TEST SUITE');
  console.log('=============================================================\n');

  const adminEmail = 'admin@dukaankhata.com';
  const adminPassword = 'Admin@123456';

  // 1. ADMIN AUTHENTICATION
  console.log('[Test 1] Authenticating Main Platform Admin...');
  const { auth, db } = await import('../config/firebase');
  const adminCred = await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
  console.log(`✓ Admin authenticated. UID: ${adminCred.user.uid}`);

  const adminDoc = await getDoc(doc(db, 'admins', adminCred.user.uid));
  if (!adminDoc.exists()) throw new Error('Admin document does not exist in /admins!');
  console.log('✓ Confirmed user is in /admins collection.');

  // 2. ADMIN REGISTERS SHOP A
  console.log('\n[Test 2] Admin registers verified Shop A (Sharma Medical)...');
  const shopAEmail = `sharma_${Date.now()}@medical.com`;
  const shopAPass = 'Sharma@123';
  const shopA = await ShopService.createShop({
    name: 'Sharma Medical Store',
    ownerName: 'Ramesh Sharma',
    ownerPhone: '9876543210',
    ownerEmail: shopAEmail,
    ownerPassword: shopAPass,
    address: 'Shop 12, Main Market',
  });
  console.log(`✓ Shop A created: ID=${shopA.id}, OwnerUID=${shopA.ownerUid}, Status=${shopA.status}`);

  // 3. ADMIN REGISTERS SHOP B (FOR TENANT ISOLATION TESTING)
  console.log('\n[Test 3] Admin registers verified Shop B (Gupta General Store)...');
  const shopBEmail = `gupta_${Date.now()}@general.com`;
  const shopBPass = 'Gupta@123';
  const shopB = await ShopService.createShop({
    name: 'Gupta General Store',
    ownerName: 'Amit Gupta',
    ownerPhone: '9822233445',
    ownerEmail: shopBEmail,
    ownerPassword: shopBPass,
    address: 'Shop 45, Old Street',
  });
  console.log(`✓ Shop B created: ID=${shopB.id}, OwnerUID=${shopB.ownerUid}, Status=${shopB.status}`);

  // 4. SIGN IN AS SHOP A OWNER
  console.log('\n[Test 4] Signing in as Shop A Owner...');
  await signOut(auth);
  const shopACred = await signInWithEmailAndPassword(auth, shopAEmail, shopAPass);
  console.log(`✓ Shop A Owner signed in. UID=${shopACred.user.uid}`);

  // 5. SHOP A BUSINESS OPERATIONS
  console.log('\n[Test 5] Executing Shop A Business Workflows (Real empty database)...');
  
  // 5.1 Add Customer
  const customerA = await CustomerService.addCustomer(shopA.id, {
    name: 'Rahul Kumar',
    phone: '9876543211',
    address: 'Flat 302, Green Residency',
  });
  console.log(`✓ Customer added: "${customerA.name}" (ID=${customerA.id}) in shops/${shopA.id}/customers`);

  // 5.2 Add Product
  const productA = await ProductService.addProduct(shopA.id, {
    name: 'Paracetamol 650mg',
    price: 30,
    unit: 'strip',
  });
  console.log(`✓ Product added: "${productA.name}" (Price=₹${productA.price}) in shops/${shopA.id}/products`);

  // 5.3 Create Bill with Credit (Atomic Transaction)
  const billA = await BillingService.createBillWithLedger(
    shopA.id,
    {
      customerId: customerA.id,
      customerName: customerA.name,
      customerPhone: customerA.phone,
      subtotal: 500,
      discount: 50,
      grandTotal: 450,
      paidAmount: 150,
      creditAmount: 300,
      paymentStatus: 'PARTIAL',
      paymentMode: 'SPLIT',
      items: [
        {
          id: 'item_1',
          productId: productA.id,
          itemName: productA.name,
          quantity: 15,
          unitPrice: 30,
          discount: 0,
          totalPrice: 450,
        },
      ],
      billDate: new Date().toISOString(),
    },
    0
  );
  console.log(`✓ Bill #${billA.billNumber} created: GrandTotal=₹${billA.grandTotal}, Credit=₹${billA.creditAmount}`);

  // 5.4 Verify derived ledger balance
  let txsA = await LedgerService.getTransactions(shopA.id);
  let due = LedgerService.calculateCustomerOutstanding(txsA, customerA.id);
  console.log(`✓ Derived outstanding for Rahul Kumar: ₹${due} (Expected: ₹300)`);
  if (due !== 300) throw new Error(`Balance mismatch! Got ${due}, expected 300`);

  // 5.5 Record Payment (Jama)
  console.log('Recording ₹100 payment received from Rahul Kumar via UPI...');
  await LedgerService.recordPayment(shopA.id, customerA.id, 100, 'UPI', 'GPay payment');
  txsA = await LedgerService.getTransactions(shopA.id);
  due = LedgerService.calculateCustomerOutstanding(txsA, customerA.id);
  console.log(`✓ New derived balance after ₹100 payment: ₹${due} (Expected: ₹200)`);
  if (due !== 200) throw new Error(`Balance mismatch! Got ${due}, expected 200`);

  // 6. ADVERSARIAL SECURITY AUDIT & TENANT ISOLATION TESTS
  console.log('\n=============================================================');
  console.log('RUNNING ADVERSARIAL ATTACKS (SHOP B ATTACKS SHOP A)');
  console.log('=============================================================\n');

  // Sign in as Shop B Owner
  await signOut(auth);
  const shopBCred = await signInWithEmailAndPassword(auth, shopBEmail, shopBPass);
  console.log(`✓ Attacker signed in as Shop B Owner: UID=${shopBCred.user.uid}`);

  // Attack 1: Shop B attempts to read Shop A's customer
  console.log('\n[Attack 1] Shop B attempts to read Shop A customer (shops/shopA/customers)...');
  try {
    await getDoc(doc(db, 'shops', shopA.id, 'customers', customerA.id));
    console.error('❌ VULNERABILITY: Shop B was able to read Shop A customer!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules (${err.code || err.message})`);
  }

  // Attack 2: Shop B attempts to write a transaction into Shop A's ledger
  console.log('\n[Attack 2] Shop B attempts to inject a transaction into Shop A ledger...');
  try {
    await setDoc(doc(db, 'shops', shopA.id, 'ledger_transactions', 'hacked_tx'), {
      shopId: shopA.id,
      customerId: customerA.id,
      transactionType: 'PAYMENT',
      amount: 99999,
      paymentMethod: 'CASH',
      transactionDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
    console.error('❌ VULNERABILITY: Shop B was able to write to Shop A ledger!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules (${err.code || err.message})`);
  }

  // Attack 3: Shop B attempts to escalate own role to 'admin'
  console.log('\n[Attack 3] Shop B attempts privilege escalation (updating own role to admin)...');
  try {
    await updateDoc(doc(db, 'users', shopBCred.user.uid), {
      role: 'admin',
    });
    console.error('❌ VULNERABILITY: User was able to elevate role to admin!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules (${err.code || err.message})`);
  }

  // Attack 4: Shop B attempts to change own shopId to shopA.id
  console.log('\n[Attack 4] Shop B attempts IDOR shop hijacking (updating own shopId to Shop A)...');
  try {
    await updateDoc(doc(db, 'users', shopBCred.user.uid), {
      shopId: shopA.id,
    });
    console.error('❌ VULNERABILITY: User was able to alter assigned shopId!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules (${err.code || err.message})`);
  }

  // Attack 5: Shop B attempts to edit an existing ledger transaction (Tampering past financial records)
  console.log('\n[Attack 5] Shop B attempts to overwrite past ledger transaction...');
  try {
    // First create a legitimate transaction in Shop B
    const bCustomer = await CustomerService.addCustomer(shopB.id, {
      name: 'Customer In B',
      phone: '9111111111',
    });
    const bTx = await LedgerService.addCredit(shopB.id, bCustomer.id, 500);
    // Now attempt to mutate this transaction (set amount to 0)
    await updateDoc(doc(db, 'shops', shopB.id, 'ledger_transactions', bTx.id), {
      amount: 0,
    });
    console.error('❌ VULNERABILITY: User was able to mutate immutable ledger entry!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules: Ledger is append-only (${err.code || err.message})`);
  }

  // Attack 6: Shop B attempts to delete a ledger transaction
  console.log('\n[Attack 6] Shop B attempts to delete ledger transaction...');
  try {
    const txs = await LedgerService.getTransactions(shopB.id);
    await deleteDoc(doc(db, 'shops', shopB.id, 'ledger_transactions', txs[0].id));
    console.error('❌ VULNERABILITY: User was able to delete ledger transaction!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules: Deletion forbidden (${err.code || err.message})`);
  }

  // Attack 7: Negative payment amount
  console.log('\n[Attack 7] Shop B attempts to record negative payment (-500)...');
  try {
    const txs = await LedgerService.getTransactions(shopB.id);
    await setDoc(doc(db, 'shops', shopB.id, 'ledger_transactions', 'neg_tx'), {
      shopId: shopB.id,
      customerId: txs[0].customerId,
      transactionType: 'PAYMENT',
      amount: -500,
      paymentMethod: 'CASH',
      transactionDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
    console.error('❌ VULNERABILITY: Negative transaction was accepted!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED by Firestore Security Rules (${err.code || err.message})`);
  }

  // 7. SHOP DEACTIVATION & ACCESS REVOCATION TEST
  console.log('\n=============================================================');
  console.log('TESTING SHOP STATUS REVOCATION (DEACTIVATED SHOP LOCK)');
  console.log('=============================================================\n');

  // Sign back in as Platform Admin
  await signOut(auth);
  await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
  console.log('Admin toggling Shop B status to "DISABLED"...');
  await ShopService.setShopStatus(shopB.id, 'DISABLED', shopB.ownerUid);
  console.log('✓ Shop B marked DISABLED in Firestore.');

  // Sign back in as Shop B owner and attempt operations
  await signOut(auth);
  await signInWithEmailAndPassword(auth, shopBEmail, shopBPass);
  console.log('Shop B owner attempting to create a new customer while shop is DISABLED...');
  try {
    await CustomerService.addCustomer(shopB.id, {
      name: 'Blocked Customer',
      phone: '9000000000',
    });
    console.error('❌ VULNERABILITY: Disabled shop was able to perform writes!');
    process.exit(1);
  } catch (err: any) {
    console.log(`✓ BLOCKED: Disabled shop cannot write to database (${err.code || err.message})`);
  }

  // Admin reactivates Shop B
  await signOut(auth);
  await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
  await ShopService.setShopStatus(shopB.id, 'ACTIVE', shopB.ownerUid);
  console.log('✓ Shop B reactivated by Admin.');

  console.log('\n=============================================================');
  console.log('ALL TESTS & ADVERSARIAL ATTACKS PASSED SUCCESSFULLY!');
  console.log('Zero Dummy Data • Multi-Tenant Isolation • Ledger Integrity Verified');
  console.log('=============================================================\n');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\n❌ Fatal Test Error:', err);
  process.exit(1);
});
