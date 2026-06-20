/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, Sparkles, HelpCircle, AlertCircle } from 'lucide-react';
import { ChatMessage, CarbonFootprint } from '../../types';
import { SecureStorage } from '../../utils/storage';

interface EcoCoachProps {
  currentFootprint?: CarbonFootprint;
}

const QUICK_PROMPTS = [
  "Suggest 3 fast actions to lower my utilities burden.",
  "Which diet has the lowest carbon footprint and why?",
  "Analyze my current carbon footprint calculation.",
  "How can I cut transportation emissions without buying an EV?"
];

export default function EcoCoach({ currentFootprint }: EcoCoachProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSimulated, setIsSimulated] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load conversational logs on mount
  useEffect(() => {
    const loaded = SecureStorage.getChatMessages();
    setMessages(loaded);
  }, []);

  // Scroll to bottom when messages list expands
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const saveMessagesToLocal = (newMsg: ChatMessage[]) => {
    setMessages(newMsg);
    SecureStorage.saveChatMessages(newMsg);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    setErrorText(null);
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    const updatedTextHistory = [...messages, userMsg];
    saveMessagesToLocal(updatedTextHistory);
    setInputValue('');
    setLoading(true);

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: updatedTextHistory,
          currentFootprint: currentFootprint || null
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an unhealthy response.');
      }

      const responseData = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: responseData.reply,
        timestamp: new Date().toISOString()
      };

      setIsSimulated(responseData.mode === 'simulation');
      saveMessagesToLocal([...updatedTextHistory, assistantMsg]);

    } catch (err: unknown) {
      console.error('Chat client failure:', err);
      setErrorText('I failed to request advice from the Eco Coach backend. Operating in simulated offline mode.');
      
      // Resilient Client-Side Fallback Answer
      const staticReply = `
        I am currently operating in **Simulated Offline Mode** due to API connectivity delays.
        
        Based on your current profile logs, here is a localized sustainability audit:
        - **Transportation Savings**: Try avoiding 1 local car trip per week. This trims ~200 kg CO2e annually.
        - **Utility Efficiency**: Swapping fully to LED bulbs and taking warm instead of hot laundry cycles saves valuable thermal and electric grid overhead.
        - **Food Waste Prevention**: Composting fruit and salad scraps keeps methane out of local landfills.
        
        Let me know if there's any specific field you'd like to investigate!
      `;

      const fallbackMsg: ChatMessage = {
        id: `msg-safe-${Date.now()}`,
        role: 'assistant',
        content: staticReply,
        timestamp: new Date().toISOString()
      };
      saveMessagesToLocal([...updatedTextHistory, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChatHistory = () => {
    SecureStorage.saveChatMessages([]);
    const initialMsg: ChatMessage = {
      id: 'msg-init-reset',
      role: 'assistant',
      content: "Chat history cleared. Hello! I'm Eco Coach, your climate advisor. How can we reduce Carbon Wise emission ratios together today?",
      timestamp: new Date().toISOString()
    };
    saveMessagesToLocal([initialMsg]);
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden flex flex-col h-[650px]" role="region" aria-label="Eco Coach Chat Room">
      {/* Thread Header */}
      <div className="bg-emerald-50/50 border-b border-emerald-100 p-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-700 flex items-center justify-center text-white">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-emerald-950 text-sm flex items-center gap-1.5 leading-none">
              Eco Coach AI
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </h3>
            <span className="text-[10px] text-emerald-800/70 mt-1 block">
              {isSimulated ? 'Local Advisory Simulation Mode' : 'Secured Gemini Assistant Platform'}
            </span>
          </div>
        </div>

        <button
          onClick={clearChatHistory}
          title="Clear all messages in thread"
          aria-label="Clear chat history"
          className="p-2 border border-emerald-100 hover:border-emerald-200 text-emerald-800 hover:text-red-700 bg-white hover:bg-red-50 rounded-xl transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Warnings & Notices */}
      {isSimulated && (
        <div className="bg-amber-50 border-b border-amber-100 px-6 py-2 flex items-center gap-2 text-[10px] text-amber-900 leading-normal">
          <Sparkles className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
          <span>Running in local rule compliance mode since process.env.GEMINI_API_KEY is not fully provisioned.</span>
        </div>
      )}

      {errorText && (
        <div className="bg-red-50 border-b border-red-100 px-6 py-2 flex items-center gap-2 text-[10px] text-red-900 leading-normal">
          <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {/* Chat messages list */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
        {messages.map((message) => {
          const isAssistant = message.role === 'assistant';
          return (
            <div
              key={message.id}
              className={`flex gap-3 max-w-[85%] ${isAssistant ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isAssistant ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-emerald-700 text-white'
              }`}>
                {isAssistant ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
              </div>
              <div className={`p-4 rounded-3xl text-xs sm:text-sm leading-relaxed ${
                isAssistant 
                  ? 'bg-white text-[#1a2e1b] border border-emerald-100/40 shadow-sm rounded-tl-none' 
                  : 'bg-emerald-700 text-white rounded-tr-none'
              }`}>
                {/* Clean inline rendering supporting basic markdown notation */}
                <div className="whitespace-pre-wrap select-text selection:bg-emerald-200">
                  {message.content.split('\n').map((line, lIdx) => {
                    let formattedLine = line;
                    // Detect high impact bullet
                    if (formattedLine.startsWith('- ') || formattedLine.startsWith('* ')) {
                      return (
                        <div key={lIdx} className="pl-4 py-0.5 relative">
                          <span className="absolute left-0 text-emerald-800">•</span>
                          {formattedLine.substring(2)}
                        </div>
                      );
                    }
                    // Simple bold notations **text**
                    if (formattedLine.includes('**')) {
                      const chunks = formattedLine.split('**');
                      return (
                        <p key={lIdx} className="mb-1">
                          {chunks.map((item, cIdx) => cIdx % 2 === 1 ? <strong key={cIdx} className="font-extrabold text-emerald-950">{item}</strong> : item)}
                        </p>
                      );
                    }
                    return <p key={lIdx} className="mb-1.5 last:mb-0">{formattedLine}</p>;
                  })}
                </div>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-3 mr-auto items-center max-w-[80%] mr-auto">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-800 border border-emerald-100">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-white border border-emerald-100 p-4 rounded-3xl rounded-tl-none flex items-center gap-2 text-xs text-emerald-800/70 shadow-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
              <span>Analyzing carbon variables...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Trigger Pills / Quick Prompts */}
      <div className="p-4 px-6 border-t border-emerald-50 bg-white">
        <div className="flex items-center gap-1.5 mb-2 overflow-x-auto no-scrollbar scroll-smooth py-1">
          {QUICK_PROMPTS.map((prompt, pIdx) => (
            <button
              key={pIdx}
              onClick={() => handleSendMessage(prompt)}
              disabled={loading}
              className="flex-shrink-0 text-[11px] font-semibold border border-emerald-100 hover:border-emerald-300 text-emerald-800 hover:text-emerald-950 bg-emerald-50/20 hover:bg-emerald-50 px-3.5 py-1.5 rounded-full transition focus:outline-none"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="flex items-center gap-3 pt-2"
        >
          <input
            type="text"
            required
            aria-label="Message carbon advisor"
            placeholder="Ask anything about home solar, dietary conversions, or airline offsets..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={loading}
            className="flex-1 bg-slate-50 border border-emerald-100 rounded-2xl p-3.5 text-xs sm:text-sm text-emerald-950 outline-none focus:ring-2 focus:ring-emerald-700 placeholder:text-emerald-800/40"
          />
          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            aria-label="Send message"
            className="bg-emerald-700 hover:bg-emerald-850 p-3.5 rounded-2xl text-white disabled:bg-emerald-200 transition shadow-sm flex items-center justify-center focus:outline-none"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
