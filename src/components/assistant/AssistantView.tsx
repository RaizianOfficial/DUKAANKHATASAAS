import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  CheckCircle2,
  Receipt,
  ArrowDownLeft,
  BookOpen,
  Users,
  BarChart3,
} from 'lucide-react';
import { AssistantParser } from '@/services/assistant/parser';
import { AssistantExecutor } from '@/services/assistant/executor';
import { VoiceService } from '@/lib/voice';
import { formatCurrency } from '@/lib/utils';
import type { Customer, Shop, AssistantMessage, AssistantAction, LedgerTransaction, Bill } from '@/types';
import type { TabType } from '../layout/BottomNav';

interface AssistantViewProps {
  shop: Shop;
  customers: Customer[];
  transactions: LedgerTransaction[];
  bills: Bill[];
  onRecordPayment: (
    customerId: string,
    amount: number,
    method?: any,
    notes?: string
  ) => Promise<void> | void;
  onAddCredit: (customerId: string, amount: number, notes?: string) => Promise<void> | void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onNavigate: (tab: TabType) => void;
  onOpenCustomerKhata: (customerId: string) => void;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  shop,
  customers,
  transactions,
  bills,
  onRecordPayment,
  onAddCredit,
  voiceEnabled,
  onToggleVoice,
  onNavigate,
  onOpenCustomerKhata,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome_msg',
      sender: 'assistant',
      text: `Namaste, ${shop.ownerName?.split(' ')[0] || 'Shop Owner'} Ji! Main aapka Dukaan Assistant hoon. Aaj counter par kya karna hai?`,
      timestamp: new Date().toISOString(),
      options: [
        { label: '+ Naya Bill', actionKey: 'NEW_BILL' },
        { label: 'Payment Record (Jama)', actionKey: 'RECORD_PAYMENT_PROMPT' },
        { label: 'Customer Khata Dekhein', actionKey: 'OPEN_KHATA' },
        { label: 'Aaj Ki Sale Dekhein', actionKey: 'TODAY_SALES' },
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [pendingAction, setPendingAction] = useState<AssistantAction | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingAction]);

  const handleSend = (textToSend?: string) => {
    const rawText = textToSend || input;
    if (!rawText.trim()) return;

    // 1. Append User Message
    const userMsg: AssistantMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: rawText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // 2. Parse Intent & Entities
    const parseResult = AssistantParser.parse(rawText, customers);

    // 3. Handle Ambiguity & Missing Fields
    if (parseResult.missingField === 'amount') {
      const custName = parseResult.customer?.name || 'Customer';
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_asst_${Date.now()}`,
          sender: 'assistant',
          text: `${custName} ka kitne rupaye ka payment record karna hai?`,
          timestamp: new Date().toISOString(),
          options: [
            { label: '₹100', actionKey: 'FILL_AMOUNT', payload: { ...parseResult, amount: 100 } },
            { label: '₹200', actionKey: 'FILL_AMOUNT', payload: { ...parseResult, amount: 200 } },
            { label: '₹500', actionKey: 'FILL_AMOUNT', payload: { ...parseResult, amount: 500 } },
            { label: '₹1,000', actionKey: 'FILL_AMOUNT', payload: { ...parseResult, amount: 1000 } },
          ],
        },
      ]);
      return;
    }

    if (parseResult.matchedCustomers.length > 1 && !parseResult.customer) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_asst_${Date.now()}`,
          sender: 'assistant',
          text: `Aap kis customer ka record update karna chahte hain?`,
          timestamp: new Date().toISOString(),
          options: parseResult.matchedCustomers.map((c) => ({
            label: `${c.name} (${c.phone})`,
            actionKey: 'SELECT_CUSTOMER',
            payload: { ...parseResult, customer: c },
          })),
        },
      ]);
      return;
    }

    if (parseResult.intent === 'UNKNOWN') {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_asst_${Date.now()}`,
          sender: 'assistant',
          text: 'Main exactly samajh nahi paaya. Aap inme se kya karna chahte hain?',
          timestamp: new Date().toISOString(),
          options: [
            { label: '+ Naya Bill Banayein', actionKey: 'NEW_BILL' },
            { label: 'Payment Jama Karein', actionKey: 'RECORD_PAYMENT_PROMPT' },
            { label: 'Khata / Baaki Dekhein', actionKey: 'OPEN_KHATA' },
            { label: 'Aaj Ki Sale', actionKey: 'TODAY_SALES' },
          ],
        },
      ]);
      return;
    }

    // 4. Build Structured Action
    const action = AssistantParser.buildAction(parseResult);

    // 5. If Confirmation Required (Financial Mutations)
    if (action.requiresConfirmation) {
      setPendingAction(action);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_asst_${Date.now()}`,
          sender: 'assistant',
          text: action.confirmationMessage || 'Kya aap is transaction ko confirm karte hain?',
          timestamp: new Date().toISOString(),
          action,
        },
      ]);
      return;
    }

    // 6. Direct Safe Read Execution
    executeAction(action);
  };

  const executeAction = async (action: AssistantAction) => {
    try {
      const { message } = await AssistantExecutor.execute(
        action,
        {
          shop,
          transactions,
          bills,
          onRecordPayment,
          onAddCredit,
        },
        voiceEnabled
      );
      setMessages((prev) => [...prev, message]);
      setPendingAction(null);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'assistant',
          text: `Error: ${err.message || 'Kuch galat ho gaya'}`,
          timestamp: new Date().toISOString(),
        },
      ]);
      setPendingAction(null);
    }
  };

  const handleOptionClick = (option: { label: string; actionKey?: string; payload?: any }) => {
    switch (option.actionKey) {
      case 'NEW_BILL':
        onNavigate('billing');
        break;
      case 'OPEN_KHATA':
        onNavigate('khata');
        break;
      case 'RECORD_PAYMENT_PROMPT':
        if (customers.length > 0) {
          setInput(`${customers[0].name} ne 500 diye`);
        } else {
          setInput('500 payment jama');
        }
        break;
      case 'TODAY_SALES':
        handleSend('Aaj kitna sale hua?');
        break;
      case 'FILL_AMOUNT':
        if (option.payload) {
          const action = AssistantParser.buildAction(option.payload);
          setPendingAction(action);
          setMessages((prev) => [
            ...prev,
            {
              id: `msg_${Date.now()}`,
              sender: 'assistant',
              text: action.confirmationMessage || 'Transaction confirm karein:',
              timestamp: new Date().toISOString(),
              action,
            },
          ]);
        }
        break;
      case 'VIEW_LEDGER':
        if (option.payload?.customerId) {
          onOpenCustomerKhata(option.payload.customerId);
        }
        break;
      default:
        handleSend(option.label);
    }
  };

  const handleReplayVoice = (text: string) => {
    VoiceService.speak(text, true);
  };

  return (
    <div className="space-y-4 animate-fade-in pb-24 md:pb-6 flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]">
      {/* Header with Greeting & Voice Switch */}
      <div className="glass-card p-4 rounded-2xl flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white text-black flex items-center justify-center shadow-lg shadow-white/10">
            <Sparkles className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Dukaan Assistant</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 font-mono">
                Rule-Based AI
              </span>
            </h2>
            <p className="text-xs text-zinc-400">
              Hindi & Hinglish voice-enabled counter assistant
            </p>
          </div>
        </div>

        <button
          onClick={onToggleVoice}
          title={voiceEnabled ? 'Voice feedback ON (Hindi)' : 'Voice feedback OFF'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
            voiceEnabled
              ? 'bg-white/15 border-white/25 text-white shadow-sm'
              : 'bg-white/5 border-white/10 text-zinc-500'
          }`}
        >
          {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden xs:inline">{voiceEnabled ? 'Hindi Voice ON' : 'Voice Muted'}</span>
        </button>
      </div>

      {/* Quick Action Suggestion Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 text-xs">
        <span className="text-zinc-500 text-[11px] shrink-0">Suggestions:</span>
        {customers.length > 0 && (
          <>
            <button
              onClick={() => handleSend(`${customers[0].name} ne 500 diye`)}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 shrink-0 font-medium transition-colors"
            >
              "{customers[0].name} ne 500 diye"
            </button>
            <button
              onClick={() => handleSend(`${customers[0].name} ka khata dikhao`)}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 shrink-0 font-medium transition-colors"
            >
              "{customers[0].name} ka khata dikhao"
            </button>
          </>
        )}
        <button
          onClick={() => handleSend('Aaj kitna sale hua?')}
          className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 shrink-0 font-medium transition-colors"
        >
          "Aaj kitna sale hua?"
        </button>
      </div>

      {/* Conversational Message Thread */}
      <div className="flex-1 overflow-y-auto space-y-3 p-2 rounded-2xl bg-black/40 border border-white/[0.06]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            } animate-fade-in`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[70%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-white text-black font-semibold rounded-br-none shadow-md'
                  : 'bg-[#18181B] border border-white/10 text-white rounded-bl-none shadow-md space-y-2'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p>{msg.text}</p>
                {msg.sender === 'assistant' && (
                  <button
                    onClick={() => handleReplayVoice(msg.text)}
                    className="text-zinc-400 hover:text-white p-0.5 shrink-0"
                    title="Speak in Hindi"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Action Confirmation Card Inside Assistant Bubble */}
              {msg.action && pendingAction?.intent === msg.action.intent && (
                <div className="mt-2 p-3 rounded-xl bg-white/5 border border-white/15 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Customer:</span>
                    <span className="font-bold text-white">{msg.action.customerName}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Amount:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      {formatCurrency(msg.action.amount || 0)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => executeAction(msg.action!)}
                      className="glass-button-primary py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm & Save
                    </button>
                    <button
                      onClick={() => {
                        setPendingAction(null);
                        setMessages((prev) => [
                          ...prev,
                          {
                            id: `cancel_${Date.now()}`,
                            sender: 'assistant',
                            text: 'Action cancel kar diya gaya.',
                            timestamp: new Date().toISOString(),
                          },
                        ]);
                      }}
                      className="py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Guided Option Chips */}
              {msg.options && msg.options.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleOptionClick(opt)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] text-zinc-200 font-medium transition-all"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[10px] text-zinc-600 px-1 mt-0.5">
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        ))}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Bar at Bottom */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="shrink-0 flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type e.g. 'Rahul ne 500 diye' or click suggestions above..."
            className="w-full glass-input rounded-2xl pl-4 pr-10 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 shadow-inner"
          />
        </div>

        <button
          type="submit"
          disabled={!input.trim()}
          className="glass-button-primary p-3 rounded-2xl flex items-center justify-center shrink-0 disabled:opacity-40 shadow-lg"
        >
          <Send className="w-5 h-5 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
};
