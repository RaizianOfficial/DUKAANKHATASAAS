import { VoiceService } from '@/lib/voice';
import { formatCurrency } from '@/lib/utils';
import { LedgerService } from '@/services/firebase/ledger.service';
import type { AssistantAction, AssistantMessage, Shop, LedgerTransaction, Bill } from '@/types';

export interface AssistantExecutionContext {
  shop: Shop;
  transactions: LedgerTransaction[];
  bills: Bill[];
  onRecordPayment: (
    customerId: string,
    amount: number,
    method?: any,
    notes?: string
  ) => Promise<void> | void;
  onAddCredit: (customerId: string, amount: number, notes?: string) => Promise<void> | void;
}

export class AssistantExecutor {
  /**
   * Execute a validated and confirmed assistant action with real tenant context
   */
  public static async execute(
    action: AssistantAction,
    context: AssistantExecutionContext,
    voiceEnabled: boolean = true
  ): Promise<{ message: AssistantMessage; voiceText?: string; redirectTab?: string }> {
    const { shop, transactions, bills, onRecordPayment, onAddCredit } = context;
    const ownerSalutation = shop.ownerName ? `${shop.ownerName.split(' ')[0]} ji` : 'ji';

    switch (action.intent) {
      case 'RECORD_PAYMENT': {
        if (!action.customerId || !action.amount) {
          throw new Error('Customer and amount are required to record payment');
        }

        const safeAmount = Number(action.amount);
        if (isNaN(safeAmount) || safeAmount <= 0) {
          throw new Error('Invalid payment amount');
        }

        await onRecordPayment(
          action.customerId,
          safeAmount,
          action.paymentMethod || 'CASH',
          action.notes
        );

        // Optimistically project new balance
        const currentDue = LedgerService.calculateCustomerOutstanding(transactions, action.customerId);
        const newBalance = Math.max(0, currentDue - safeAmount);

        const text = `✓ ${action.customerName} ka ${formatCurrency(
          safeAmount
        )} payment record kar diya gaya hai. Ab bacha hua balance: ${formatCurrency(newBalance)}.`;
        const voiceText = `${action.customerName} ka ${safeAmount} rupaye payment record kar diya gaya hai, ${ownerSalutation}.`;

        if (voiceEnabled) {
          VoiceService.speak(voiceText, true);
        }

        return {
          message: {
            id: `msg_${Date.now()}`,
            sender: 'assistant',
            text,
            timestamp: new Date().toISOString(),
            status: 'executed',
            options: [
              { label: 'View Ledger', actionKey: 'VIEW_LEDGER', payload: { customerId: action.customerId } },
              { label: 'Send Statement', actionKey: 'SEND_STATEMENT', payload: { customerId: action.customerId } },
              { label: '+ New Bill', actionKey: 'NEW_BILL', payload: { customerId: action.customerId } },
            ],
          },
          voiceText,
        };
      }

      case 'ADD_CREDIT': {
        if (!action.customerId || !action.amount) {
          throw new Error('Customer and amount are required to add credit');
        }

        const safeAmount = Number(action.amount);
        if (isNaN(safeAmount) || safeAmount <= 0) {
          throw new Error('Invalid credit amount');
        }

        await onAddCredit(action.customerId, safeAmount, action.notes || 'Udhaar via assistant');

        const currentDue = LedgerService.calculateCustomerOutstanding(transactions, action.customerId);
        const newBalance = currentDue + safeAmount;

        const text = `✓ ${action.customerName} ke khate me ${formatCurrency(
          safeAmount
        )} udhaar likh diya gaya hai. Ab kul baaki: ${formatCurrency(newBalance)}.`;
        const voiceText = `${action.customerName} ke khate me ${safeAmount} rupaye udhaar likh diya gaya hai.`;

        if (voiceEnabled) {
          VoiceService.speak(voiceText, true);
        }

        return {
          message: {
            id: `msg_${Date.now()}`,
            sender: 'assistant',
            text,
            timestamp: new Date().toISOString(),
            status: 'executed',
            options: [
              { label: 'View Ledger', actionKey: 'VIEW_LEDGER', payload: { customerId: action.customerId } },
              { label: 'Send Statement', actionKey: 'SEND_STATEMENT', payload: { customerId: action.customerId } },
            ],
          },
          voiceText,
        };
      }

      case 'GET_LEDGER': {
        if (!action.customerId) {
          throw new Error('Customer required to get ledger');
        }
        const due = LedgerService.calculateCustomerOutstanding(transactions, action.customerId);
        const text = `${action.customerName} ka kul baaki balance: ${formatCurrency(due)}.`;
        const voiceText = `${action.customerName} ka kul baaki balance ${due} rupaye hai.`;

        if (voiceEnabled) {
          VoiceService.speak(voiceText, true);
        }

        return {
          message: {
            id: `msg_${Date.now()}`,
            sender: 'assistant',
            text,
            timestamp: new Date().toISOString(),
            options: [
              {
                label: 'Record Payment (Jama)',
                actionKey: 'RECORD_PAYMENT',
                payload: { customerId: action.customerId, customerName: action.customerName },
              },
              {
                label: 'Add Credit (Udhaar)',
                actionKey: 'ADD_CREDIT',
                payload: { customerId: action.customerId, customerName: action.customerName },
              },
              { label: 'View Full Khata', actionKey: 'VIEW_LEDGER', payload: { customerId: action.customerId } },
            ],
          },
          voiceText,
        };
      }

      case 'GET_TODAY_SALES': {
        const todayBills = bills.filter(
          (b) => new Date(b.billDate).toDateString() === new Date().toDateString()
        );
        const totalSales = todayBills.reduce((sum, b) => sum + b.grandTotal, 0);
        const text = `Aaj kul ${todayBills.length} bills bane hain aur total sale ${formatCurrency(totalSales)} hui hai.`;
        const voiceText = `Aaj kul ${todayBills.length} bills bane hain aur total sale ${Math.round(totalSales)} rupaye hui hai, ${ownerSalutation}.`;

        if (voiceEnabled) {
          VoiceService.speak(voiceText, true);
        }

        return {
          message: {
            id: `msg_${Date.now()}`,
            sender: 'assistant',
            text,
            timestamp: new Date().toISOString(),
            options: [
              { label: '+ New Bill', actionKey: 'NEW_BILL' },
              { label: 'View Today Bills', actionKey: 'VIEW_BILLS' },
            ],
          },
          voiceText,
        };
      }

      default: {
        return {
          message: {
            id: `msg_${Date.now()}`,
            sender: 'assistant',
            text: 'Operation completed.',
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  }
}
