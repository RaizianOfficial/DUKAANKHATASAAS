import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Customer } from '@/types';

export class CustomerService {
  private static getCollectionRef(shopId: string) {
    return collection(db, 'shops', shopId, 'customers');
  }

  public static subscribeCustomers(
    shopId: string,
    callback: (customers: Customer[]) => void
  ): () => void {
    const q = query(this.getCollectionRef(shopId), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const customers: Customer[] = snapshot.docs.map((d) => ({
          ...(d.data() as Customer),
          id: d.id,
          shopId,
        }));
        callback(customers);
      },
      (error) => {
        console.error('[CustomerService] Error listening to customers:', error);
      }
    );
  }

  public static async getCustomers(shopId: string): Promise<Customer[]> {
    const q = query(this.getCollectionRef(shopId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      ...(d.data() as Customer),
      id: d.id,
      shopId,
    }));
  }

  public static async addCustomer(
    shopId: string,
    customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>
  ): Promise<Customer> {
    const customerId = `cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const newCustomer: Customer = {
      ...customerData,
      id: customerId,
      shopId,
      name: customerData.name.trim(),
      phone: customerData.phone.trim(),
      address: customerData.address?.trim() || '',
      notes: customerData.notes?.trim() || '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await setDoc(doc(db, 'shops', shopId, 'customers', customerId), newCustomer);
    return newCustomer;
  }

  public static async updateCustomer(
    shopId: string,
    customerId: string,
    updates: Partial<Customer>
  ): Promise<void> {
    const nowIso = new Date().toISOString();
    await updateDoc(doc(db, 'shops', shopId, 'customers', customerId), {
      ...updates,
      updatedAt: nowIso,
    });
  }
}
