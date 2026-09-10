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
import type { Product } from '@/types';

export class ProductService {
  private static getCollectionRef(shopId: string) {
    return collection(db, 'shops', shopId, 'products');
  }

  public static subscribeProducts(
    shopId: string,
    callback: (products: Product[]) => void
  ): () => void {
    const q = query(this.getCollectionRef(shopId), orderBy('name', 'asc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const products: Product[] = snapshot.docs.map((d) => ({
          ...(d.data() as Product),
          id: d.id,
          shopId,
        }));
        callback(products);
      },
      (error) => {
        console.error('[ProductService] Error listening to products:', error);
      }
    );
  }

  public static async getProducts(shopId: string): Promise<Product[]> {
    const q = query(this.getCollectionRef(shopId), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      ...(d.data() as Product),
      id: d.id,
      shopId,
    }));
  }

  public static async addProduct(
    shopId: string,
    productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'shopId'>
  ): Promise<Product> {
    const productId = `prod_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const price = Number(productData.price);
    if (isNaN(price) || price < 0) {
      throw new Error('Product price must be a valid non-negative number');
    }

    const cleanPayload: Record<string, any> = {
      id: productId,
      shopId,
      name: productData.name.trim(),
      price: Math.round(price * 100) / 100,
      unit: productData.unit || 'pcs',
      sku: productData.sku?.trim() || '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (productData.purchasePrice !== undefined && productData.purchasePrice !== null) {
      cleanPayload.purchasePrice = Number(productData.purchasePrice);
    }

    await setDoc(doc(db, 'shops', shopId, 'products', productId), cleanPayload);
    return cleanPayload as Product;
  }
}
