/**
 * DataStore - Multi-Tenant Firebase Facade
 * 
 * NOTE: The application now uses real Firebase Services partitioned by shopId subcollections:
 * - CustomerService (@/services/firebase/customer.service)
 * - ProductService (@/services/firebase/product.service)
 * - BillingService (@/services/firebase/billing.service)
 * - LedgerService (@/services/firebase/ledger.service)
 * - ShopService (@/services/firebase/shop.service)
 * 
 * Dummy data has been completely eliminated in accordance with the Multi-Tenant architecture.
 */

export { CustomerService } from './firebase/customer.service';
export { ProductService } from './firebase/product.service';
export { BillingService } from './firebase/billing.service';
export { LedgerService } from './firebase/ledger.service';
export { ShopService } from './firebase/shop.service';
