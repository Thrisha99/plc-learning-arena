import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Bot,
  Send,
  X,
  Sparkles,
  User,
  HelpCircle,
  RotateCcw,
  Download,
  Copy,
  Check,
  Trash2,
  Save
} from 'lucide-react';

interface AIMentorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string | null;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const KNOWLEDGE_FALLBACKS: Record<string, string> = {
  pnp: `### PNP (Sourcing) vs NPN (Sinking) Wiring Guide:
- **PNP Sensor (Sourcing)**: Switched positive voltage (+24V). Current flows OUT of the sensor black signal wire into the PLC input terminal.
- **PLC Requirement**: Requires a **Sinking Input Module** (where the PLC input terminal provides a current path down to 0V ground).
- **Golden Rule**: Match PNP Sourcing sensors with Sinking PLC cards; match NPN Sinking sensors with Sourcing PLC cards.`,

  latch: `### Seal-In (Latch) Circuit Troubleshooting:
A classic 3-wire seal-in requires:
1. An **XIC --[ ]-- START** pushbutton (momentary NO).
2. Wired in **parallel** with an **XIC --[ ]-- MOTOR_COIL** auxiliary contact.
3. Placed in series with an **XIO --[/]-- STOP** pushbutton.
4. Driving an **OTE --( )-- MOTOR_COIL** coil.

If your motor drops immediately when Start is released, check:
- Is the parallel branch contact addressed to the exact same tag as the output coil?
- Is the Stop button normally closed in field hardware?`,

  timer: `### TON vs TOF Timers:
- **TON (Timer On-Delay)**:
  - When rung input goes TRUE, it begins timing.
  - Done (DN) bit turns ON only after elapsed time reaches Preset.
  - If rung input goes FALSE at any point before DN, the timer immediately resets to 0!
- **TOF (Timer Off-Delay)**:
  - Done (DN) bit turns ON immediately when rung goes TRUE.
  - Timing begins when the rung goes FALSE! DN remains ON for the preset duration after input is lost.`,

  counter: `### CTU (Count-Up) Counter Mechanics:
- Increments only on the **rising edge (0 -> 1 transition)** of the rung condition.
- If a sensor stays physically blocked, the counter will NOT keep counting!
- All counters are **retentive**: they retain their accumulated count through power cuts until an explicit **RES** instruction is energized.`
};

const DEFAULT_WELCOME: Message = {
  id: 'welcome',
  sender: 'assistant',
  text: "Hello! I am your AI Industrial Automation & PLC Mentor. Ask me anything about ladder logic design, sinking/sourcing wiring, timers, counters, or troubleshooting specific challenge rungs.",
  timestamp: 'Now'
};

export const AIMentorPanel: React.FC<AIMentorPanelProps> = ({
  isOpen,
  onClose,
  initialPrompt
}) => {
  const { user } = useAuth();
  const storageKey = `plc_mentor_chat_${user?.id || 'guest'}`;

  // Initialize messages from localStorage
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [DEFAULT_WELCOME];
  });

  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Automatically save chat messages to localStorage whenever they update
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, storageKey]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  // Export / Save chat as a text/markdown file
  const handleSaveAndExport = () => {
    const formatted = messages.map(m => {
      const author = m.sender === 'user' ? (user?.fullName || 'Student') : 'AI Mentor';
      return `### [${m.timestamp}] ${author}:\n${m.text}\n`;
    }).join('\n---\n\n');

    const fileContent = `# PLC Learning Arena - AI Tutor Conversation\nDate: ${new Date().toLocaleString()}\nStudent: ${user?.fullName || 'Student'}\n\n---\n\n${formatted}`;

    const blob = new Blob([fileContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plc_mentor_chat_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Copy full chat transcript to clipboard
  const handleCopyChat = () => {
    const transcript = messages.map(m => {
      const author = m.sender === 'user' ? 'You' : 'AI Mentor';
      return `[${m.timestamp}] ${author}: ${m.text}`;
    }).join('\n\n');

    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clear / Reset chat
  const handleClearChat = () => {
    if (confirm('Clear current chat history?')) {
      const fresh = [DEFAULT_WELCOME];
      setMessages(fresh);
      try {
        localStorage.setItem(storageKey, JSON.stringify(fresh));
      } catch {}
    }
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputText('');
    setIsTyping(true);

    try {
      // Try backend proxy endpoint
      const response = await fetch('/api/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.answer || data.text;
        setMessages(prev => [
          ...prev,
          {
            id: `msg-${Date.now() + 1}`,
            sender: 'assistant',
            text: reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        setIsTyping(false);
        return;
      }
    } catch {
      // Fallback
    }

    // Local knowledge synthesis fallback
    setTimeout(() => {
      const lower = textToSend.toLowerCase();
      let reply = "That's an important PLC concept. In IEC 61131 ladder logic, deterministic scan cycles ensure that inputs are sampled once per scan, rungs are evaluated sequentially from top to bottom, and all output coils are updated simultaneously during the output scan phase. Double check your rung addresses and ensure you are not using duplicate OTE coils!";

      if (lower.includes('pnp') || lower.includes('sink') || lower.includes('source') || lower.includes('npn')) {
        reply = KNOWLEDGE_FALLBACKS.pnp;
      } else if (lower.includes('latch') || lower.includes('seal') || lower.includes('hold') || lower.includes('start')) {
        reply = KNOWLEDGE_FALLBACKS.latch;
      } else if (lower.includes('timer') || lower.includes('ton') || lower.includes('tof')) {
        reply = KNOWLEDGE_FALLBACKS.timer;
      } else if (lower.includes('counter') || lower.includes('ctu') || lower.includes('ctd')) {
        reply = KNOWLEDGE_FALLBACKS.counter;
      }

      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 700);
  };

  const starterPrompts = [
    "How do I wire a PNP sensor to a Sinking input?",
    "Explain why my motor won't stay latched after releasing Start",
    "What is the difference between TON and TOF timers?",
    "How does a CTU counter handle a sensor that stays blocked?"
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-700/80 shadow-2xl flex flex-col animate-slideLeft">
      {/* Drawer Header */}
      <div className="p-4 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/40">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Gemini AI Tutor</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950 text-emerald-300 rounded border border-emerald-800 flex items-center gap-1">
                <Save className="w-2.5 h-2.5" />
                <span>Auto-Saved</span>
              </span>
            </h2>
            <p className="text-[10px] text-slate-400">Industrial Automation & IEC 61131 Specialist</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Copy Transcript */}
          <button
            onClick={handleCopyChat}
            title="Copy Chat Transcript"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          {/* Save / Download as Markdown File */}
          <button
            onClick={handleSaveAndExport}
            title="Save & Export Chat as .md notes"
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Reset / Clear Chat */}
          <button
            onClick={handleClearChat}
            title="Reset Chat History"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Close Panel */}
          <button
            onClick={onClose}
            title="Close Drawer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'assistant' && (
              <div className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-cyan-500 text-slate-950 font-medium rounded-tr-none'
                  : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}
            >
              {m.text}
              <div
                className={`text-[9px] mt-1 text-right ${
                  m.sender === 'user' ? 'text-slate-800' : 'text-slate-500'
                }`}
              >
                {m.timestamp}
              </div>
            </div>

            {m.sender === 'user' && (
              <div className="w-6 h-6 rounded-md bg-cyan-500 text-slate-950 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                U
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2 items-center text-slate-400 text-xs">
            <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>AI Tutor is analyzing your logic...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Starter Prompts */}
      <div className="p-2 border-t border-slate-800 bg-slate-950/40">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
          Suggested Technical Questions:
        </div>
        <div className="flex flex-wrap gap-1 px-1">
          {starterPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="text-left text-[11px] px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="p-3 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about ladder rungs, PNP sensors, timers..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
