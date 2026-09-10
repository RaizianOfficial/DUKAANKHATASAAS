import { INTENT_KEYWORDS, STOP_WORDS } from './grammar';
import type { AssistantIntent, AssistantAction, Customer } from '@/types';

export interface ParseResult {
  intent: AssistantIntent;
  confidence: number;
  customer?: Customer;
  matchedCustomers: Customer[];
  amount?: number;
  missingField?: 'amount' | 'customer';
  rawInput: string;
}

export class AssistantParser {
  /**
   * Parse shopkeeper natural language input into structured intent & entities
   */
  public static parse(input: string, customers: Customer[]): ParseResult {
    const rawInput = input.trim();
    const lower = rawInput.toLowerCase();

    // 1. Detect Intent
    const detectedIntent = this.detectIntent(lower);

    // 2. Extract Amount
    const amount = this.extractAmount(lower);

    // 3. Extract Customer
    const matchedCustomers = this.extractCustomer(lower, customers);
    const customer = matchedCustomers.length === 1 ? matchedCustomers[0] : undefined;

    // 4. Check for missing required fields for mutations
    let missingField: 'amount' | 'customer' | undefined;
    if (detectedIntent === 'RECORD_PAYMENT' || detectedIntent === 'ADD_CREDIT') {
      if (!amount) {
        missingField = 'amount';
      } else if (!customer && matchedCustomers.length === 0) {
        missingField = 'customer';
      }
    }

    const confidence = detectedIntent !== 'UNKNOWN' ? 0.9 : 0.2;

    return {
      intent: detectedIntent,
      confidence,
      customer,
      matchedCustomers,
      amount,
      missingField,
      rawInput,
    };
  }

  private static detectIntent(text: string): AssistantIntent {
    // Check intents with priority to specific keywords
    for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
      if (intent === 'UNKNOWN') continue;
      for (const kw of keywords) {
        if (text.includes(kw)) {
          return intent as AssistantIntent;
        }
      }
    }
    return 'UNKNOWN';
  }

  private static extractAmount(text: string): number | undefined {
    // Matches: 500, ₹500, Rs. 500, 500.50, 500 rupaye, 500/-
    const regex = /(?:₹|rs\.?|rupaye|rupee|inr)?\s*(\d+(?:,\d+)*(?:\.\d{1,2})?)\s*(?:₹|rs\.?|rupaye|rupee|\/-)?/i;
    const match = text.match(regex);
    if (match && match[1]) {
      const cleanNum = match[1].replace(/,/g, '');
      const val = parseFloat(cleanNum);
      if (!isNaN(val) && val > 0) {
        return val;
      }
    }
    return undefined;
  }

  private static extractCustomer(text: string, customers: Customer[]): Customer[] {
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .split(/\s+/)
      .filter((w) => !STOP_WORDS.has(w) && isNaN(Number(w)));

    if (words.length === 0) return [];

    const matches: Customer[] = [];

    // Exact or substring match in customer names or phones
    for (const cust of customers) {
      const custName = cust.name.toLowerCase();
      const custPhone = cust.phone;

      // Check if any significant word matches name or phone
      const isMatched = words.some(
        (word) =>
          word.length >= 2 &&
          (custName.includes(word) || custPhone.includes(word) || word.includes(custName.split(' ')[0]))
      );

      if (isMatched) {
        matches.push(cust);
      }
    }

    return matches;
  }

  /**
   * Builds the safe confirmation payload
   */
  public static buildAction(result: ParseResult): AssistantAction {
    const isMutation =
      result.intent === 'RECORD_PAYMENT' ||
      result.intent === 'ADD_CREDIT' ||
      result.intent === 'CREATE_BILL';

    let confirmationMessage: string | undefined;

    if (result.intent === 'RECORD_PAYMENT' && result.customer && result.amount) {
      confirmationMessage = `Kya aap ${result.customer.name} ka ₹${result.amount} Payment (Jama) record karna chahte hain?`;
    } else if (result.intent === 'ADD_CREDIT' && result.customer && result.amount) {
      confirmationMessage = `Kya aap ${result.customer.name} ke naam par ₹${result.amount} Udhaar likhna chahte hain?`;
    }

    return {
      intent: result.intent,
      customerId: result.customer?.id,
      customerName: result.customer?.name,
      customerPhone: result.customer?.phone,
      amount: result.amount,
      requiresConfirmation: isMutation && Boolean(result.amount && result.customer),
      confirmationMessage,
    };
  }
}
