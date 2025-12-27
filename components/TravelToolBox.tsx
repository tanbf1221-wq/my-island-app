
import React, { useState, useRef, useEffect } from 'react';
import Card from './Card';
import { 
  Calculator, 
  Languages, 
  Camera, 
  X, 
  ArrowRightLeft, 
  Sparkles,
  RefreshCw,
  Settings2,
  ArrowUpDown,
  Check,
  BrainCircuit,
  ChevronLeft,
  Upload
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Trip } from '../types';

interface TravelToolboxProps {
  trip: Trip | null;
}

const TravelToolbox: React.FC<TravelToolboxProps> = ({ trip }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<'calculator' | 'translator' | null>(null);
  
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [exchangeRate, setExchangeRate] = useState(0.215);
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [rateInput, setRateInput] = useState('0.215');
  const [conversionDirection, setConversionDirection] = useState<'toBase' | 'toTarget'>('toBase');

  const [translateText, setTranslateText] = useState('');
  const [translationResult, setTranslationResult] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  
  // Smart Advisor State
  const [smartAdvice, setSmartAdvice] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (trip) {
      let r = 1;
      if (trip.targetCurrency === 'JPY') r = 0.215;
      else if (trip.targetCurrency === 'KRW') r = 0.024;
      else if (trip.targetCurrency === 'USD') r = 32.5;
      setExchangeRate(r);
      setRateInput(r.toString());
    }
  }, [trip?.id]);

  const getSmartAdvice = async () => {
    if (calcDisplay === '0') return;
    setIsThinking(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const converted = getConvertedAmount();
      const prompt = `你是一位幽默的旅行智慧助手。用戶目前在旅行（目的地：${trip?.destination || '國外'}），他正在計算一個價格：
      原始金額：${calcDisplay} ${conversionDirection === 'toBase' ? trip?.targetCurrency : trip?.baseCurrency}
      換算後的金額：${converted} ${conversionDirection === 'toBase' ? trip?.baseCurrency : trip?.targetCurrency}
      
      請給予一段簡短、幽默且實用的消費建議（30字以內）。例如：太划算了、這錢花得值得、或是開玩笑說這可以買好幾杯珍奶。`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setSmartAdvice(response.text || '');
    } catch (e) {
      console.error(e);
      setSmartAdvice('這價格... 我也算不出來，但感覺你想買就買吧！💸');
    } finally {
      setIsThinking(false);
    }
  };

  const handleTranslate = async (imageInput?: string) => {
    setIsTranslating(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      let prompt = "你是一位專業的旅行翻譯官。";
      let contents: any = [];
      if (imageInput) {
        prompt += "請辨識圖片中的所有文字，並翻譯成繁體中文。請以條列式輸出原文與對應翻譯。";
        contents = { parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageInput } }, { text: prompt }] };
      } else {
        prompt += `請將以下文字從自動偵測的語言翻譯成繁體中文：\n"${translateText}"`;
        contents = prompt;
      }
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents });
      setTranslationResult(response.text || '翻譯失敗');
    } catch (error) {
      setTranslationResult('翻譯發生錯誤。');
    } finally { setIsTranslating(false); }
  };

  const appendToCalc = (val: string) => {
    if (calcDisplay === '0' && val !== '.') setCalcDisplay(val);
    else setCalcDisplay(prev => prev + val);
    setSmartAdvice(''); // 輸入變更時清除建議
  };

  const calculate = () => {
    try {
      const result = eval(calcDisplay.replace('×', '*').replace('÷', '/'));
      setCalcDisplay(Number(result.toFixed(2)).toString());
    } catch { setCalcDisplay('Error'); }
  };

  const getConvertedAmount = () => {
    const val = parseFloat(calcDisplay);
    if (isNaN(val)) return '0';
    return (conversionDirection === 'toBase' ? val * exchangeRate : val / exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  const currentBase = trip?.baseCurrency || 'TWD';
  const currentTarget = trip?.targetCurrency || 'JPY';

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)} 
        className="fixed bottom-24 right-6 w-14 h-14 bg-[#6B99C3] text-white rounded-full soft-shadow flex items-center justify-center z-[100] active:scale-90 transition-all border-2 border-white/20 hover:bg-[#5888b3]"
      >
        <Sparkles size={24} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-24 right-6 w-[340px] z-[200] animate-in slide-in-from-bottom-6 duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden relative">
        <button 
          onClick={() => { setIsOpen(false); setActiveTool(null); }} 
          className="absolute top-6 right-6 text-gray-300 hover:text-[#6B99C3] transition-colors z-10"
        >
          <X size={20} />
        </button>

        {!activeTool ? (
          <div className="p-8 pt-10">
            <h2 className="text-xl font-black text-[#374151] mb-6 flex items-center gap-2">
              <Sparkles className="text-[#6B99C3]" size={18} /> 旅行小助手
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTool('calculator')} 
                className="bg-[#6B99C3]/5 p-6 rounded-3xl border border-[#6B99C3]/10 flex flex-col items-center gap-3 active:scale-95 transition-all hover:bg-[#6B99C3]/10"
              >
                <div className="w-12 h-12 bg-[#6B99C3] text-white rounded-2xl flex items-center justify-center shadow-md shadow-[#6B99C3]/20">
                  <Calculator size={22} />
                </div>
                <span className="font-black text-[12px] text-[#5D534A]">匯率計算</span>
              </button>
              <button 
                onClick={() => setActiveTool('translator')} 
                className="bg-[#A5C9CA]/5 p-6 rounded-3xl border border-[#A5C9CA]/10 flex flex-col items-center gap-3 active:scale-95 transition-all hover:bg-[#A5C9CA]/10"
              >
                <div className="w-12 h-12 bg-[#A5C9CA] text-white rounded-2xl flex items-center justify-center shadow-md shadow-[#A5C9CA]/20">
                  <Languages size={22} />
                </div>
                <span className="font-black text-[12px] text-[#5D534A]">AI 翻譯</span>
              </button>
            </div>
          </div>
        ) : activeTool === 'calculator' ? (
          <div className="p-6 pt-10 animate-in fade-in duration-300">
             <div className="flex items-center justify-between mb-4">
                <button onClick={() => setActiveTool(null)} className="text-[#6B99C3] flex items-center gap-1 font-black text-xs"><ChevronLeft size={16} /> 返回</button>
                <button 
                  onClick={() => setIsEditingRate(!isEditingRate)} 
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black transition-all ${isEditingRate ? 'bg-[#6B99C3] text-white' : 'bg-gray-50 text-[#6B99C3]'}`}
                >
                  <Settings2 size={10} /> 匯率
                </button>
             </div>
             
             {isEditingRate && (
               <div className="mb-4 p-3 bg-gray-50 rounded-2xl border border-[#6B99C3]/20 flex items-center gap-2 animate-in slide-in-from-top-2">
                  <span className="text-[10px] font-black text-gray-400">1 {currentTarget} =</span>
                  <input type="number" value={rateInput} onChange={(e) => setRateInput(e.target.value)} className="flex-1 bg-transparent font-black outline-none text-[#6B99C3]" />
                  <button onClick={() => {setExchangeRate(parseFloat(rateInput)); setIsEditingRate(false);}} className="bg-[#6B99C3] text-white p-1 rounded-lg"><Check size={14} /></button>
               </div>
             )}

             <div className="bg-gray-50 rounded-[1.5rem] p-5 mb-4 border border-gray-100 shadow-inner">
                <div className="flex justify-between items-center mb-3">
                   <div className="flex flex-col">
                      <p className="text-[9px] text-gray-400 font-black uppercase">{conversionDirection === 'toBase' ? currentTarget : currentBase}</p>
                      <p className="text-3xl font-black text-[#374151]">{calcDisplay}</p>
                   </div>
                   <button 
                    onClick={() => setConversionDirection(prev => prev === 'toBase' ? 'toTarget' : 'toBase')} 
                    className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-[#6B99C3] shadow-sm active:rotate-180 transition-all border border-gray-50"
                  >
                    <ArrowUpDown size={16} />
                  </button>
                </div>
                <div className="flex justify-between items-end border-t border-dashed border-gray-200 pt-3">
                   <div className="flex flex-col">
                      <p className="text-[9px] text-gray-400 font-black uppercase">{conversionDirection === 'toBase' ? currentBase : currentTarget}</p>
                      <p className="text-2xl font-black text-[#6B99C3]">{getConvertedAmount()}</p>
                   </div>
                   <button onClick={getSmartAdvice} disabled={isThinking} className="bg-white px-3 py-1.5 rounded-full shadow-sm text-[9px] font-black text-[#6B99C3] flex items-center gap-1.5 active:scale-95 border border-gray-50">
                      {isThinking ? <RefreshCw size={10} className="animate-spin" /> : <BrainCircuit size={10} />}
                      AI 建議
                   </button>
                </div>
                {smartAdvice && (
                  <div className="mt-3 bg-white p-2.5 rounded-xl border border-[#6B99C3]/10 animate-in fade-in zoom-in">
                    <p className="text-[10px] font-bold text-[#5D534A] italic leading-tight">「{smartAdvice}」</p>
                  </div>
                )}
             </div>

             <div className="grid grid-cols-4 gap-2 mb-2">
                {['7','8','9','÷','4','5','6','×','1','2','3','-','0','.','=','+'].map(btn => (
                  <button key={btn} onClick={() => btn === '=' ? calculate() : appendToCalc(btn)}
                    className={`h-11 rounded-xl font-black text-base active:scale-90 transition-all ${
                      ['÷','×','-','+','='].includes(btn) ? 'bg-[#6B99C3] text-white shadow-sm shadow-[#6B99C3]/20' : 'bg-white text-[#374151] border border-gray-100 hover:border-[#6B99C3]/20'
                    }`}
                  >
                    {btn}
                  </button>
                ))}
             </div>
             <button onClick={() => setCalcDisplay('0')} className="w-full py-1 text-[8px] font-black text-gray-300 uppercase tracking-widest hover:text-[#6B99C3]">Clear Display</button>
          </div>
        ) : (
          <div className="p-6 pt-10 animate-in fade-in duration-300">
             <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setActiveTool(null)} className="text-[#A5C9CA] font-black flex items-center text-xs"><ChevronLeft size={16} /> 返回</button>
             </div>
             <div className="space-y-4">
                <div className="relative">
                   <textarea 
                    value={translateText} 
                    onChange={(e) => setTranslateText(e.target.value)} 
                    placeholder="輸入文字或點選右下角相機翻譯..."
                    className="w-full h-32 bg-gray-50 rounded-2xl p-4 font-bold text-xs border border-gray-100 focus:border-[#A5C9CA] outline-none transition-all resize-none shadow-inner" 
                   />
                   <div className="absolute bottom-4 right-4 flex gap-2">
                      <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => handleTranslate((reader.result as string).split(',')[1]);
                          reader.readAsDataURL(file);
                        }
                      }} capture="environment" />
                      <button 
                        onClick={() => fileInputRef.current?.click()} 
                        className="w-10 h-10 bg-white text-[#A5C9CA] rounded-xl flex items-center justify-center shadow-sm active:scale-90 border border-gray-50"
                      >
                        <Camera size={18} />
                      </button>
                   </div>
                </div>
                <button 
                  onClick={() => handleTranslate()} 
                  disabled={isTranslating || !translateText} 
                  className="w-full py-4 bg-[#A5C9CA] text-white rounded-2xl font-black shadow-md shadow-[#A5C9CA]/20 active:scale-95 flex items-center justify-center gap-2 text-sm"
                >
                  {isTranslating ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />} 
                  AI 即時翻譯
                </button>
                {translationResult && (
                  <div className="bg-[#A5C9CA]/5 border border-dashed border-[#A5C9CA]/30 rounded-2xl p-4 animate-in fade-in zoom-in max-h-40 overflow-y-auto no-scrollbar">
                    <p className="text-[11px] font-bold text-[#5D534A] leading-relaxed whitespace-pre-wrap">{translationResult}</p>
                  </div>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelToolbox;
