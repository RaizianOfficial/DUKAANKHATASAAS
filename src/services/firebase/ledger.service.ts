import {
  collection,
  doc,
  getDocs,
  setDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Customer, LedgerTransaction } from '@/types';

export class LedgerService {
  private static getCollectionRef(shopId: string) {
    return collection(db, 'shops', shopId, 'ledger_transactions');
  }

  public static subscribeTransactions(
    shopId: string,
    callback: (transactions: LedgerTransaction[]) => void
  ): () => void {
    const q = query(this.getCollectionRef(shopId), orderBy('transactionDate', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const txs: LedgerTransaction[] = snapshot.docs.map((d) => ({
          ...(d.data() as LedgerTransaction),
          id: d.id,
          shopId,
        }));
        callback(txs);
      },
      (error) => {
        console.error('[LedgerService] Error listening to transactions:', error);
      }
    );
  }

  public static async getTransactions(shopId: string): Promise<LedgerTransaction[]> {
    const q = query(this.getCollectionRef(shopId), orderBy('transactionDate', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      ...(d.data() as LedgerTransaction),
      id: d.id,
      shopId,
    }));
  }

  /**
   * Append-only payment recording (Jama)
   */
  public static async recordPayment(
    shopId: string,
    customerId: string,
    amount: number,
    paymentMethod: 'CASH' | 'UPI' | 'BANK_TRANSFER' = 'CASH',
    notes?: string
  ): Promise<LedgerTransaction> {
    const safeAmount = Number(amount);
    if (isNaN(safeAmount) || safeAmount <= 0) {
      throw new Error('Payment amount must be a positive number');
    }

    const txId = `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const newTx: LedgerTransaction = {
      id: txId,
      shopId,
      customerId,
      transactionType: 'PAYMENT',
      amount: Math.round(safeAmount * 100) / 100,
      paymentMethod,
      notes: notes?.trim() || `Payment received via ${paymentMethod}`,
      transactionDate: nowIso,
      createdAt: nowIso,
    };

    await setDoc(doc(db, 'shops', shopId, 'ledger_transactions', txId), newTx);
    return newTx;
  }

  /**
   * Append-only direct credit entry (Udhaar)
   */
  public static async addCredit(
    shopId: string,
    customerId: string,
    amount: number,
    notes?: string,
    billId?: string
  ): Promise<LedgerTransaction> {
    const safeAmount = Number(amount);
    if (isNaN(safeAmount) || safeAmount <= 0) {
      throw new Error('Credit amount must be a positive number');
    }

    const txId = `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const newTx: LedgerTransaction = {
      id: txId,
      shopId,
      customerId,
      billId,
      transactionType: 'CREDIT',
      amount: Math.round(safeAmount * 100) / 100,
      paymentMethod: billId ? 'BILL_CREDIT' : 'CASH',
      notes: notes?.trim() || 'Direct credit added to khata',
      transactionDate: nowIso,
      createdAt: nowIso,
    };

    await setDoc(doc(db, 'shops', shopId, 'ledger_transactions', txId), newTx);
    return newTx;
  }

  /**
   * DERIVED MATH:
   * Outstanding = Sum(CREDIT) - Sum(PAYMENT)
   * Prevents arbitrary balance overrides and guarantees auditability.
   */
  public static calculateCustomerOutstanding(
    transactions: LedgerTransaction[],
    customerId: string
  ): number {
    const customerTxs = transactions.filter((t) => t.customerId === customerId);
    const creditTotal = customerTxs
      .filter((t) => t.transactionType === 'CREDIT')
      .reduce((sum, t) => sum + t.amount, 0);
    const paymentTotal = customerTxs
      .filter((t) => t.transactionType === 'PAYMENT')
      .reduce((sum, t) => sum + t.amount, 0);

    return Math.max(0, Math.round((creditTotal - paymentTotal + Number.EPSILON) * 100) / 100);
  }

  public static calculateTotalOutstanding(
    customers: Customer[],
    transactions: LedgerTransaction[]
  ): number {
    return customers.reduce(
      (sum, c) => sum + this.calculateCustomerOutstanding(transactions, c.id),
      0
    );
  }
}
