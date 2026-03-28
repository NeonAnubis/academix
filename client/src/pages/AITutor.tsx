import { useState, useEffect, useRef } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePaperAirplane, HiOutlineChat } from 'react-icons/hi';
import { motion } from 'framer-motion';

const AITutor = () => {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get('/ai/history');
        const history = data.reverse().flatMap((h: any) => [
          { role: 'user', content: h.message },
          { role: 'assistant', content: h.response },
        ]);
        setMessages(history);
      } catch { /* ignore */ }
    };
    loadHistory();
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { message: userMessage });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch {
      toast.error('AI service unavailable');
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I am temporarily unavailable. Please try again later.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <div className="mb-6"><h1 className="text-3xl font-bold text-dark-900">AI Tutor</h1><p className="text-dark-500 mt-1">Your personal AI-powered learning assistant</p></div>
      <div className="flex-1 card flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mb-4"><HiOutlineChat className="w-10 h-10 text-primary-300" /></div>
              <h3 className="text-xl font-semibold text-dark-900 mb-2">Start a Conversation</h3>
              <p className="text-dark-500 max-w-md">Ask me anything about your courses, assignments, or any topic you'd like to learn about.</p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {['Explain quantum computing', 'Help me with calculus', 'Summarize machine learning'].map((q) => (
                  <button key={q} onClick={() => setInput(q)} className="px-4 py-2 rounded-xl border border-dark-200 text-sm text-dark-600 hover:border-primary-300 hover:text-primary-400 transition-colors">{q}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-5 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-primary-300 text-white rounded-br-md' : 'bg-dark-50 text-dark-800 rounded-bl-md'}`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-dark-50 rounded-2xl rounded-bl-md px-5 py-4">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-dark-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-dark-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-dark-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={sendMessage} className="p-4 border-t border-dark-100">
          <div className="flex gap-3">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} className="input-field flex-1" placeholder="Ask anything..." disabled={loading} />
            <button type="submit" className="btn-primary px-4" disabled={loading || !input.trim()}><HiOutlinePaperAirplane className="w-5 h-5 rotate-90" /></button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AITutor;
