import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User as UserIcon, Loader2, MessageSquare, AlertCircle } from 'lucide-react';

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: 'Hai! Saya pembantu AI Asrama SK Tatau. Ada apa-apa yang boleh saya bantu hari ini?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);
    setError(null);

    try {
      // Check if API key is present
      if (!process.env.API_KEY) {
        throw new Error("Kunci API tidak dijumpai. Sila pastikan pembolehubah persekitaran telah ditetapkan.");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
            { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: "Anda adalah pembantu AI yang mesra, sopan, dan profesional untuk Asrama Sekolah Kebangsaan Tatau. Jawab soalan berkaitan pengurusan asrama, kesihatan murid, peraturan sekolah, dan tips pendidikan dengan bahasa Melayu yang mudah difahami dan menggalakkan. Jangan berikan maklumat peribadi murid. Jika tidak pasti, sarankan pengguna merujuk kepada Guru Besar atau PK HEM.",
        },
      });

      const text = response.text;
      if (text) {
        setMessages(prev => [...prev, { role: 'model', text }]);
      } else {
        throw new Error("Tiada respons diterima.");
      }

    } catch (err: any) {
      console.error("Chat Error:", err);
      setError("Maaf, terdapat gangguan sambungan. Sila cuba lagi sebentar lagi.");
      setMessages(prev => [...prev, { role: 'model', text: "Maaf, saya menghadapi masalah untuk memproses permintaan anda sekarang." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="animate-fade-in h-[calc(100vh-140px)] flex flex-col">
       {/* Header */}
       <div className="bg-white rounded-t-xl shadow-sm p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                <span className="bg-blue-100 p-2 rounded-lg"><MessageSquare size={24} /></span> Pembantu AI Asrama
            </h2>
            <p className="text-sm text-gray-500 mt-1 ml-1">Tanya saya tentang peraturan, prosedur, atau nasihat umum.</p>
          </div>
          <div className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
             <span className="relative flex h-2 w-2">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
             </span>
             Online
          </div>
       </div>

       {/* Chat Area */}
       <div className="flex-1 bg-gray-50 overflow-y-auto p-6 space-y-6 border-x border-gray-200">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div className={`flex items-start max-w-[80%] md:max-w-[70%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm
                    ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white text-blue-600 border border-blue-100'}`}>
                    {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={18} />}
                  </div>

                  {/* Bubble */}
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${msg.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'}`}>
                    {msg.text}
                  </div>
               </div>
            </div>
          ))}
          
          {isLoading && (
             <div className="flex justify-start">
                <div className="flex items-start gap-3">
                   <div className="w-8 h-8 rounded-full bg-white text-blue-600 border border-blue-100 flex items-center justify-center shadow-sm">
                      <Bot size={18} />
                   </div>
                   <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin text-primary" />
                      <span className="text-xs text-gray-500 font-medium">Sedang menaip...</span>
                   </div>
                </div>
             </div>
          )}
          
          {error && (
             <div className="flex justify-center my-4">
                <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs flex items-center gap-2 border border-red-100">
                   <AlertCircle size={14} /> {error}
                </div>
             </div>
          )}

          <div ref={messagesEndRef} />
       </div>

       {/* Input Area */}
       <div className="bg-white p-4 border-t border-gray-200 rounded-b-xl shadow-md">
          <div className="relative flex items-center gap-2">
             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Taip soalan anda di sini..."
                disabled={isLoading}
                className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition disabled:opacity-50"
             />
             <button 
               onClick={handleSend} 
               disabled={!input.trim() || isLoading}
               className="absolute right-2 p-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-primary transition shadow-sm"
             >
                {isLoading ? <Loader2 size={18} className="animate-spin"/> : <Send size={18} />}
             </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-2">
            AI boleh melakukan kesilapan. Sila semak maklumat penting.
          </p>
       </div>
    </div>
  );
};

export default Chatbot;