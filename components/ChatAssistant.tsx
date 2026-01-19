import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, ChevronDown, ChevronUp, AlertTriangle, X } from 'lucide-react';
import { ChatMessage, Alert, AlertStatus, ChatAction } from '../types';
import { getSafetyAdvice } from '../services/geminiService';
import { MODULE_CONFIG } from '../constants';

interface ChatAssistantProps {
  contextLogs: string[]; // Recent alerts as context
  analyzingAlert: Alert | null;
  onUpdateAlertStatus: (id: string, status: AlertStatus) => void;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ contextLogs, analyzingAlert, onUpdateAlertStatus }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello, Captain. I am Sentry. I am monitoring the vessel for SOLAS violations. How can I assist?', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Handle Analyzing Alert Trigger
  useEffect(() => {
    if (analyzingAlert) {
      setIsOpen(true);
      handleAlertAnalysis(analyzingAlert);
    }
  }, [analyzingAlert]);

  const handleAlertAnalysis = async (alert: Alert) => {
    const timeString = new Date(alert.timestamp).toLocaleTimeString();

    // 1. Add User "System" Message
    const userMsg: ChatMessage = {
      role: 'user',
      text: `Analyze Alert ID: ${alert.id}`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    // 2. Generate Detailed Report (Strict Plain Text Formatting)
    const report = `
----------------------------------------------------
ALERT ANALYSIS REPORT
----------------------------------------------------
Timing: ${timeString}
Camera: ${alert.camera}
Location: ${alert.location}
Alert Type: ${MODULE_CONFIG[alert.type]?.label || alert.type}
Severity: ${alert.severity}
----------------------------------------------------
Detection Summary:
${alert.message}
----------------------------------------------------
`;

    // 3. Define Interactive Actions
    const actions: ChatAction[] = [
      { label: 'Issue Acknowledged', action: AlertStatus.ACKNOWLEDGED, style: 'secondary' },
      { label: 'Action in Progress', action: AlertStatus.IN_PROGRESS, style: 'primary' },
      { label: 'Issue Resolved', action: AlertStatus.RESOLVED, style: 'success' }
    ];

    // Simulate AI Delay
    setTimeout(() => {
      const botMsg: ChatMessage = {
        role: 'model',
        text: report.trim(),
        timestamp: Date.now(),
        actions: actions
      };
      setMessages(prev => [...prev, botMsg]);
      setIsLoading(false);
    }, 800);
  };

  const handleActionClick = (alertId: string, action: AlertStatus, label: string) => {
    if (!analyzingAlert) return;

    // Update global state
    onUpdateAlertStatus(analyzingAlert.id, action);

    // Add confirmation message to chat
    const confirmMsg: ChatMessage = {
      role: 'user',
      text: `Selected: ${label}`,
      timestamp: Date.now()
    };
    const responseMsg: ChatMessage = {
      role: 'model',
      text: `Live Feed Updated: Alert ${analyzingAlert.id} marked as ${action}.`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, confirmMsg, responseMsg]);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const context = `Recent System Alerts:\n${contextLogs.slice(-5).join('\n')}`;
    const responseText = await getSafetyAdvice(input, context);

    const botMsg: ChatMessage = { role: 'model', text: responseText, timestamp: Date.now() };
    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-white dark:bg-slate-900 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 text-[#2E90FA] p-4 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] flex items-center gap-2 transition-all z-50 border border-[#E4E7EC] dark:border-slate-700 group hover:-translate-y-1"
      >
        <div className="bg-[#2E90FA] rounded-full p-2 text-white group-hover:scale-110 transition-transform shadow-md">
          <Bot size={20} />
        </div>
        <span className="font-semibold text-[#101828] dark:text-white pr-2">Sentry</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white dark:bg-slate-900 border border-[#E4E7EC] dark:border-slate-800 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.2)] dark:shadow-[0_12px_24px_rgba(0,0,0,0.3)] flex flex-col z-50 max-h-[600px] flex-grow font-sans overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300 transition-colors duration-300">
      {/* Header */}
      <div className="p-4 bg-white dark:bg-slate-900 border-b border-[#F1F3F5] dark:border-slate-800 flex justify-between items-center cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-slate-800 transition-colors" onClick={() => setIsOpen(false)}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#2E90FA] rounded-lg shadow-sm">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#101828] dark:text-white">Sentry</h3>
            <p className="text-[10px] text-[#667085] dark:text-slate-400 font-medium">AI Safety Consultant</p>
          </div>
        </div>
        <div className="p-2 hover:bg-[#F2F4F7] dark:hover:bg-slate-700 rounded-full text-[#98A2B3] dark:text-slate-500">
          <ChevronDown size={18} />
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 h-[400px] bg-white dark:bg-slate-900 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`flex gap-3 max-w-[95%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-[#E4E7EC] dark:border-slate-700 ${msg.role === 'user' ? 'bg-[#F2F4F7] dark:bg-slate-700' : 'bg-[#EFF8FF] dark:bg-blue-900/20'}`}>
                {msg.role === 'user' ? <User size={14} className="text-[#667085] dark:text-slate-300" /> : <Bot size={14} className="text-[#2E90FA]" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-[#2E90FA] text-white rounded-tr-none shadow-sm' : 'bg-[#F9FAFB] dark:bg-slate-800 text-[#344054] dark:text-slate-200 border border-[#E4E7EC] dark:border-slate-700 rounded-tl-none font-mono text-xs'}`}>
                {msg.text}
              </div>
            </div>

            {/* Actions Buttons */}
            {msg.actions && analyzingAlert && (
              <div className="flex flex-col gap-2 mt-1 ml-12 w-[80%]">
                {msg.actions.map((action, actionIdx) => {
                  let btnClass = "bg-white dark:bg-slate-800 hover:bg-[#F9FAFB] dark:hover:bg-slate-700 border-[#E4E7EC] dark:border-slate-700 text-[#344054] dark:text-slate-300";
                  if (action.style === 'primary') btnClass = "bg-[#EFF8FF] dark:bg-blue-900/20 hover:bg-[#D1E9FF] dark:hover:bg-blue-900/40 border-[#B2DDFF] dark:border-blue-900/30 text-[#175CD3] dark:text-blue-400";
                  if (action.style === 'success') btnClass = "bg-[#ECFDF3] dark:bg-green-900/20 hover:bg-[#D1FADF] dark:hover:bg-green-900/40 border-[#D1FADF] dark:border-green-900/30 text-[#027A48] dark:text-green-400";

                  return (
                    <button
                      key={actionIdx}
                      onClick={() => handleActionClick(analyzingAlert.id, action.action as AlertStatus, action.label)}
                      className={`text-xs font-semibold py-2.5 px-4 rounded-lg border transition-colors text-left shadow-sm hover:shadow ${btnClass}`}
                    >
                      {action.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-[#EFF8FF] dark:bg-blue-900/20 flex items-center justify-center border border-[#B2DDFF] dark:border-blue-900/30"><Bot size={14} className="text-[#2E90FA]" /></div>
            <div className="p-4 rounded-2xl bg-[#F9FAFB] dark:bg-slate-800 border border-[#E4E7EC] dark:border-slate-700 rounded-tl-none flex gap-1.5 items-center h-12">
              <span className="w-1.5 h-1.5 bg-[#98A2B3] dark:bg-slate-500 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-[#98A2B3] dark:bg-slate-500 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-[#98A2B3] dark:bg-slate-500 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#F1F3F5] dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-3 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask Sentry..."
          className="flex-1 bg-white dark:bg-slate-950 border border-[#E4E7EC] dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm text-[#101828] dark:text-white placeholder-[#98A2B3] dark:placeholder-slate-500 focus:ring-2 focus:ring-[#2E90FA]/20 focus:border-[#2E90FA] transition-all outline-none font-medium"
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="p-2.5 bg-[#2E90FA] hover:bg-[#1570EF] text-white rounded-lg shadow-sm disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatAssistant;