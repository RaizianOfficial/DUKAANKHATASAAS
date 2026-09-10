import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, getSecondaryAuth } from '@/config/firebase';
import type { Shop, ShopStatus, User } from '@/types';

export interface CreateShopInput {
  name: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerPassword?: string;
  address?: string;
  memoNotes?: string;
}

export class ShopService {
  /**
   * Subscribe to real-time updates for all shops (Admin use)
   */
  public static subscribeShops(callback: (shops: Shop[]) => void): () => void {
    const q = query(collection(db, 'shops'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const shops: Shop[] = snapshot.docs.map((docSnap) => ({
          ...(docSnap.data() as Shop),
          id: docSnap.id,
        }));
        callback(shops);
      },
      (error) => {
        console.error('[ShopService] Failed to subscribe to shops:', error);
      }
    );
  }

  /**
   * Fetch all registered shops once (Admin use)
   */
  public static async getAllShops(): Promise<Shop[]> {
    const q = query(collection(db, 'shops'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
      ...(docSnap.data() as Shop),
      id: docSnap.id,
    }));
  }

  /**
   * Fetch a single shop by shopId
   */
  public static async getShop(shopId: string): Promise<Shop | null> {
    const snap = await getDoc(doc(db, 'shops', shopId));
    if (!snap.exists()) return null;
    return { ...(snap.data() as Shop), id: snap.id };
  }

  /**
   * Subscribe to a single shop (Shop keeper session)
   */
  public static subscribeShop(
    shopId: string,
    callback: (shop: Shop | null) => void
  ): () => void {
    return onSnapshot(
      doc(db, 'shops', shopId),
      (snap) => {
        if (!snap.exists()) {
          callback(null);
        } else {
          callback({ ...(snap.data() as Shop), id: snap.id });
        }
      },
      (err) => {
        console.error('[ShopService] Error watching shop:', err);
      }
    );
  }

  /**
   * Admin creates a new verified shop and initializes owner account
   */
  public static async createShop(input: CreateShopInput): Promise<Shop> {
    const shopId = `shop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const initialPassword = input.ownerPassword || 'Dukaan@123';

    // 1. Create shop owner account using secondary auth app so admin is NOT signed out
    let ownerUid: string;
    try {
      const secondaryAuth = getSecondaryAuth();
      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth,
        input.ownerEmail.trim(),
        initialPassword
      );
      ownerUid = userCredential.user.uid;
      // Sign out immediately from secondary auth
      await signOut(secondaryAuth);
    } catch (authError: any) {
      console.error('[ShopService] Auth user creation failed:', authError);
      throw new Error(
        `Failed to create owner account (${input.ownerEmail}): ${authError.message || 'Auth error'}`
      );
    }

    const nowIso = new Date().toISOString();

    const newShop: Shop = {
      id: shopId,
      name: input.name.trim(),
      ownerName: input.ownerName.trim(),
      phone: input.ownerPhone.trim(),
      ownerEmail: input.ownerEmail.trim(),
      ownerUid,
      address: input.address?.trim() || '',
      memoNotes: input.memoNotes?.trim() || 'Thank you for your visit!',
      currency: 'INR',
      status: 'ACTIVE',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const newUser: User = {
      id: ownerUid,
      email: input.ownerEmail.trim(),
      phone: input.ownerPhone.trim(),
      role: 'shop_owner',
      shopId,
      status: 'ACTIVE',
      createdAt: nowIso,
    };

    // 2. Persist in Firestore
    await setDoc(doc(db, 'shops', shopId), newShop);
    await setDoc(doc(db, 'users', ownerUid), newUser);

    return newShop;
  }

  /**
   * Admin toggles shop status (ACTIVE or DISABLED)
   */
  public static async setShopStatus(
    shopId: string,
    status: ShopStatus,
    ownerUid?: string
  ): Promise<void> {
    const nowIso = new Date().toISOString();
    await updateDoc(doc(db, 'shops', shopId), {
      status,
      updatedAt: nowIso,
    });

    if (ownerUid) {
      try {
        await updateDoc(doc(db, 'users', ownerUid), {
          status,
        });
      } catch (err) {
        console.warn('[ShopService] Could not update user doc status:', err);
      }
    }
  }

  /**
   * Shop owner updates their own shop profile
   */
  public static async updateShopProfile(
    shopId: string,
    updates: Partial<Pick<Shop, 'name' | 'phone' | 'address' | 'memoNotes' | 'ownerName'>>
  ): Promise<void> {
    const nowIso = new Date().toISOString();
    await updateDoc(doc(db, 'shops', shopId), {
      ...updates,
      updatedAt: nowIso,
    });
  }
}
