import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  limit,
  query,
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { Shop, User, UserRole, ShopStatus } from '@/types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: User | null;
  shop: Shop | null;
  isAdmin: boolean;
  isShopOwner: boolean;
  isShopActive: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, pass: string) => Promise<{ role: UserRole; shopId?: string }>;
  logout: () => Promise<void>;
  bootstrapAdmin: (email: string, pass: string) => Promise<void>;
  checkBootstrapStatus: () => Promise<boolean>;
  refreshShop: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = userProfile?.role === 'admin';
  const isShopOwner = userProfile?.role === 'shop_owner';
  const isShopActive =
    isAdmin || (isShopOwner && userProfile?.status === 'ACTIVE' && shop?.status === 'ACTIVE');

  // Load user profile & shop data upon auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setLoading(true);
      setError(null);
      setCurrentUser(fbUser);

      if (!fbUser) {
        setUserProfile(null);
        setShop(null);
        setLoading(false);
        return;
      }

      try {
        // 1. Check if user is in /admins/{uid}
        const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        if (adminSnap.exists()) {
          const adminData: User = {
            id: fbUser.uid,
            email: fbUser.email || '',
            role: 'admin',
            status: 'ACTIVE',
            createdAt: adminSnap.data().createdAt || new Date().toISOString(),
          };
          setUserProfile(adminData);
          setShop(null);
          setLoading(false);
          return;
        }

        // 2. Check /users/{uid}
        const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
        if (userSnap.exists()) {
          const userData = userSnap.data() as User;
          setUserProfile(userData);

          if (userData.role === 'shop_owner' && userData.shopId) {
            const shopSnap = await getDoc(doc(db, 'shops', userData.shopId));
            if (shopSnap.exists()) {
              setShop({ ...(shopSnap.data() as Shop), id: shopSnap.id });
            } else {
              setShop(null);
            }
          }
        } else {
          // If neither exists, user is unprovisioned
          setUserProfile(null);
          setShop(null);
        }
      } catch (err: any) {
        console.error('[AuthContext] Error loading user profile:', err);
        setError(err.message || 'Failed to load user credentials');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshShop = async () => {
    if (userProfile?.shopId) {
      const snap = await getDoc(doc(db, 'shops', userProfile.shopId));
      if (snap.exists()) {
        setShop({ ...(snap.data() as Shop), id: snap.id });
      }
    }
  };

  const login = async (email: string, pass: string): Promise<{ role: UserRole; shopId?: string }> => {
    setError(null);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
    const uid = cred.user.uid;

    // Check admin
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    if (adminSnap.exists()) {
      return { role: 'admin' };
    }

    // Check user
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      const u = userSnap.data() as User;
      return { role: u.role, shopId: u.shopId };
    }

    throw new Error('No assigned role found for this account. Contact platform administrator.');
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUserProfile(null);
    setShop(null);
  };

  /**
   * Safe Admin Bootstrap:
   * Used to register the primary SaaS administrator if no admins exist yet
   */
  const bootstrapAdmin = async (email: string, pass: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    const uid = cred.user.uid;
    const nowIso = new Date().toISOString();

    // Create /admins/{uid}
    await setDoc(doc(db, 'admins', uid), {
      id: uid,
      email: email.trim(),
      createdAt: nowIso,
    });

    // Create /users/{uid}
    const adminUser: User = {
      id: uid,
      email: email.trim(),
      role: 'admin',
      status: 'ACTIVE',
      createdAt: nowIso,
    };
    await setDoc(doc(db, 'users', uid), adminUser);
  };

  const checkBootstrapStatus = async (): Promise<boolean> => {
    try {
      const q = query(collection(db, 'admins'), limit(1));
      const snap = await getDocs(q);
      return snap.empty;
    } catch {
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        shop,
        isAdmin,
        isShopOwner,
        isShopActive,
        loading,
        error,
        login,
        logout,
        bootstrapAdmin,
        checkBootstrapStatus,
        refreshShop,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
