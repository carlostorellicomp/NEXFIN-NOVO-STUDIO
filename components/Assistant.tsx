
import React, { useState, useRef, useEffect } from 'react';
import { parseFinanceInput } from '../services/geminiService';
import { Transaction, TransactionType, Recurrence } from '../types';

interface AssistantProps {
  onAddTransaction: (t: Partial<Transaction>) => void;
  categories: any[];
  currency: string;
}

const Assistant: React.FC<AssistantProps> = ({ onAddTransaction, categories, currency }) => {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info', msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const recognitionRef = useRef<any>(null);

  const getTodayISO = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'pt-BR';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleProcess(transcript);
      };

      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = () => setIsListening(false);
    }
  }, []);

  const handleProcess = async (textInput: string) => {
    if (!textInput.trim()) return;
    setIsProcessing(true);
    setFeedback({ type: 'info', msg: 'NexFin Core analisando...' });
    
    const result = await parseFinanceInput(textInput);
    
    if (result) {
      const category = categories.find(c => c.name.toLowerCase() === result.categoryName.toLowerCase()) || categories[categories.length - 1];
      onAddTransaction({
        description: result.description,
        amount: result.amount,
        type: result.type,
        categoryId: category.id,
        tags: result.tags,
        isFixed: result.isFixed,
        recurrence: result.recurrence,
        date: getTodayISO()
      });
      setFeedback({ type: 'success', msg: `Lançamento processado: ${result.description} | ${currency}${result.amount.toLocaleString()}` });
      setInput('');
    } else {
      setFeedback({ type: 'error', msg: "Erro no processamento neural. Pode repetir?" });
    }
    setIsProcessing(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setFeedback({ type: 'info', msg: 'Escaneando OCR...' });

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const result = await parseFinanceInput({ data: base64Data, mimeType: file.type });
      
      if (result) {
        const category = categories.find(c => c.name.toLowerCase() === result.categoryName.toLowerCase()) || categories[categories.length - 1];
        onAddTransaction({
          description: result.description,
          amount: result.amount,
          type: result.type,
          categoryId: category.id,
          tags: result.tags,
          isFixed: result.isFixed,
          recurrence: result.recurrence,
          date: getTodayISO()
        });
        setFeedback({ type: 'success', msg: `Dados extraídos: ${result.description} | ${currency}${result.amount.toLocaleString()}` });
      } else {
        setFeedback({ type: 'error', msg: "Falha ao escanear documento." });
      }
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  return (
    <div className="flex flex-col gap-6 bg-white/5 p-8 rounded-[3rem] shadow-2xl border border-white/10 backdrop-blur-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent animate-pulse"></div>

      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] relative">
          <i className="fa-solid fa-brain text-xl"></i>
          {isProcessing && <div className="absolute inset-0 rounded-2xl border-2 border-indigo-400 animate-ping"></div>}
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-100 tracking-tight">NexFin Core</h2>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Neural Network Online</span>
          </div>
        </div>
      </div>

      <div className="relative group">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite ou use a voz para lançar..."
          className="w-full p-6 pr-14 bg-black/20 border border-white/10 text-slate-100 rounded-[2rem] focus:ring-2 focus:ring-indigo-500/50 focus:outline-none transition-all resize-none h-32 text-sm font-medium placeholder:text-slate-600 shadow-inner group-hover:border-white/20"
        />
        <button 
          onClick={toggleListening}
          className={`absolute bottom-5 right-5 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-90 ${isListening ? 'bg-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.7)] text-white' : 'bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30'}`}
        >
          <i className={`fa-solid ${isListening ? 'fa-stop' : 'fa-microphone'} text-xl`}></i>
        </button>
      </div>

      <div className="flex gap-3">
        <button 
          disabled={isProcessing || !input.trim()}
          onClick={() => handleProcess(input)}
          className="flex-[2] bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(79,70,229,0.4)] active:scale-95 uppercase tracking-widest text-xs"
        >
          {isProcessing ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-bolt-lightning"></i>}
          <span>ENVIAR</span>
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 bg-white/5 text-slate-300 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center border border-white/10 group active:scale-95"
          title="Tirar foto do recibo"
        >
          <i className="fa-solid fa-camera text-lg group-hover:scale-110 transition-transform"></i>
        </button>
      </div>
      
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileUpload}
      />

      {feedback && (
        <div className={`mt-2 p-5 rounded-2xl text-[11px] font-bold flex items-center gap-4 animate-in slide-in-from-top-2 duration-300 ${
          feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' :
          feedback.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]' :
          'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
        }`}>
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
            feedback.type === 'success' ? 'bg-emerald-500 text-slate-900' :
            feedback.type === 'error' ? 'bg-rose-500 text-white' :
            'bg-indigo-500 text-white'
          }`}>
            <i className={`fa-solid ${
              feedback.type === 'success' ? 'fa-check' :
              feedback.type === 'error' ? 'fa-triangle-exclamation' :
              'fa-info'
            }`}></i>
          </div>
          <span className="leading-snug">{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export default Assistant;
