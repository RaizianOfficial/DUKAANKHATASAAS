import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Bill, LedgerTransaction } from '@/types';

export class BillingService {
  private static getCollectionRef(shopId: string) {
    return collection(db, 'shops', shopId, 'bills');
  }

  public static subscribeBills(
    shopId: string,
    callback: (bills: Bill[]) => void
  ): () => void {
    const q = query(this.getCollectionRef(shopId), orderBy('billDate', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const bills: Bill[] = snapshot.docs.map((d) => ({
          ...(d.data() as Bill),
          id: d.id,
          shopId,
        }));
        callback(bills);
      },
      (error) => {
        console.error('[BillingService] Error listening to bills:', error);
      }
    );
  }

  public static async getBills(shopId: string): Promise<Bill[]> {
    const q = query(this.getCollectionRef(shopId), orderBy('billDate', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      ...(d.data() as Bill),
      id: d.id,
      shopId,
    }));
  }

  /**
   * ATOMIC BILL CREATION:
   * Uses Firestore runTransaction to guarantee that if creditAmount > 0,
   * the bill and the corresponding ledger transaction are written simultaneously!
   */
  public static async createBillWithLedger(
    shopId: string,
    billInput: Omit<Bill, 'id' | 'billNumber' | 'createdAt' | 'shopId'>,
    currentBillsCount: number
  ): Promise<Bill> {
    const billId = `bill_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nextBillNumber = `BILL-${String(currentBillsCount + 1).padStart(4, '0')}`;
    const nowIso = new Date().toISOString();

    const newBill: Bill = {
      ...billInput,
      id: billId,
      shopId,
      billNumber: nextBillNumber,
      createdAt: nowIso,
      billDate: billInput.billDate || nowIso,
      subtotal: Math.round(billInput.subtotal * 100) / 100,
      discount: Math.round(billInput.discount * 100) / 100,
      grandTotal: Math.round(billInput.grandTotal * 100) / 100,
      paidAmount: Math.round(billInput.paidAmount * 100) / 100,
      creditAmount: Math.round(billInput.creditAmount * 100) / 100,
    };

    const billRef = doc(db, 'shops', shopId, 'bills', billId);

    const cleanBillPayload: Record<string, any> = {};
    Object.keys(newBill).forEach((k) => {
      const val = (newBill as any)[k];
      if (val !== undefined) cleanBillPayload[k] = val;
    });

    await runTransaction(db, async (transaction) => {
      // 1. Write the bill document
      transaction.set(billRef, cleanBillPayload);

      // 2. If credit is given and customer is assigned, write ledger entry atomically
      if (newBill.creditAmount > 0 && newBill.customerId) {
        const txId = `tx_bill_${billId}`;
        const ledgerRef = doc(db, 'shops', shopId, 'ledger_transactions', txId);

        const ledgerTx: LedgerTransaction = {
          id: txId,
          shopId,
          customerId: newBill.customerId,
          billId,
          transactionType: 'CREDIT',
          amount: newBill.creditAmount,
          paymentMethod: 'BILL_CREDIT',
          notes: `Bill #${nextBillNumber} credit entry (${newBill.items.length} items)`,
          transactionDate: newBill.billDate,
          createdAt: nowIso,
        };

        transaction.set(ledgerRef, ledgerTx);
      }
    });

    return newBill;
  }
}
