
import React, { useState, useCallback, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RotateCcw, 
  ArrowRight, 
  Download, 
  Plus, 
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Settings2,
  Wand2
} from 'lucide-react';
import { STYLE_PRESETS, CUSTOM_STYLE_ID } from './constants';
import { StylePreset, GenerationHistory } from './types';
import { fileToBase64, generateHeadshot, editImage, urlToBase64 } from './services/geminiService';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedStyleId, setSelectedStyleId] = useState<string>(STYLE_PRESETS[0].id);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationHistory[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultImage(null);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;
    
    setIsGenerating(true);
    setError(null);
    try {
      const base64 = await fileToBase64(selectedFile);
      
      let finalPrompt = '';
      let styleName = '';
      
      if (selectedStyleId === CUSTOM_STYLE_ID) {
        if (!customPrompt.trim()) {
          throw new Error("Please describe your custom style.");
        }
        finalPrompt = `Transform this person into a high-quality professional headshot. Use the following style: ${customPrompt}. Ensure the person looks professional and the lighting is studio-quality.`;
        styleName = 'Custom Style';
      } else {
        const style = STYLE_PRESETS.find(s => s.id === selectedStyleId);
        finalPrompt = style?.prompt || '';
        styleName = style?.name || 'Standard';
      }

      const result = await generateHeadshot(base64, finalPrompt, selectedFile.type);
      setResultImage(result);
      
      const newHistory: GenerationHistory = {
        id: Date.now().toString(),
        originalUrl: previewUrl!,
        resultUrl: result,
        style: styleName,
        timestamp: Date.now()
      };
      setHistory(prev => [newHistory, ...prev]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    if (!resultImage || !editPrompt) return;

    setIsGenerating(true);
    setError(null);
    try {
      const base64 = await urlToBase64(resultImage);
      const result = await editImage(base64, editPrompt);
      setResultImage(result);
      setEditPrompt('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during editing.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `proshot-${Date.now()}.png`;
    link.click();
  };

  const reset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResultImage(null);
    setEditPrompt('');
    setCustomPrompt('');
    setError(null);
    setSelectedStyleId(STYLE_PRESETS[0].id);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Camera size={26} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                ProShot <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Studio</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Powered by Gemini AI</p>
            </div>
          </div>
          
          {previewUrl && (
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition-all text-sm font-semibold px-4 py-2 hover:bg-red-50 rounded-full"
            >
              <RotateCcw size={16} />
              Start Over
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Input & Configuration */}
        <div className="lg:col-span-5 space-y-8">
          {!previewUrl ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group border-2 border-dashed border-slate-300 rounded-[2.5rem] p-12 text-center hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer transition-all flex flex-col items-center justify-center aspect-square shadow-sm"
            >
              <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                <Upload size={36} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Upload your photo</h3>
              <p className="text-slate-500 text-sm max-w-[280px] leading-relaxed">
                Take a casual selfie or upload a portrait. For best results, ensure your face is clearly visible.
              </p>
              <div className="mt-8 px-6 py-2.5 bg-indigo-600 text-white rounded-full text-sm font-bold shadow-lg shadow-indigo-200 group-hover:bg-indigo-700 transition-colors">
                Choose File
              </div>
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                accept="image/*"
              />
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Source Preview</h3>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 text-indigo-600 text-xs font-bold hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-full transition-colors"
                  >
                    <Plus size={14} /> Replace
                  </button>
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                </div>
                <div className="relative rounded-[2rem] overflow-hidden aspect-[4/5] bg-slate-900 border-4 border-white shadow-2xl group ring-1 ring-slate-200">
                  <img src={previewUrl} alt="Original" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                  <div className="absolute bottom-4 left-4 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[11px] font-bold text-white uppercase border border-white/30 tracking-wider">
                    Ready to Transform
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Select Your Look</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {STYLE_PRESETS.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyleId(style.id)}
                      className={`relative group rounded-[1.25rem] overflow-hidden border-2 transition-all text-left ${
                        selectedStyleId === style.id 
                          ? 'border-indigo-600 ring-4 ring-indigo-50 scale-[0.98]' 
                          : 'border-white hover:border-slate-200 shadow-sm'
                      }`}
                    >
                      <img src={style.thumbnail} alt={style.name} className="w-full h-20 object-cover" />
                      <div className="p-2.5 bg-white">
                        <p className={`text-[11px] font-bold truncate ${selectedStyleId === style.id ? 'text-indigo-600' : 'text-slate-800'}`}>
                          {style.name}
                        </p>
                      </div>
                      {selectedStyleId === style.id && (
                        <div className="absolute top-2 right-2 bg-indigo-600 text-white p-0.5 rounded-full ring-2 ring-white">
                          <CheckCircle2 size={10} />
                        </div>
                      )}
                    </button>
                  ))}
                  
                  {/* Custom Style Toggle */}
                  <button
                    onClick={() => setSelectedStyleId(CUSTOM_STYLE_ID)}
                    className={`relative group rounded-[1.25rem] overflow-hidden border-2 transition-all flex flex-col ${
                      selectedStyleId === CUSTOM_STYLE_ID 
                        ? 'border-indigo-600 ring-4 ring-indigo-50 scale-[0.98] bg-indigo-50' 
                        : 'border-white hover:border-slate-200 bg-white shadow-sm'
                    }`}
                  >
                    <div className={`h-20 w-full flex items-center justify-center ${selectedStyleId === CUSTOM_STYLE_ID ? 'text-indigo-600' : 'text-slate-300'}`}>
                      <Settings2 size={24} className={selectedStyleId === CUSTOM_STYLE_ID ? 'animate-pulse' : ''} />
                    </div>
                    <div className="p-2.5 w-full">
                      <p className={`text-[11px] font-bold ${selectedStyleId === CUSTOM_STYLE_ID ? 'text-indigo-600' : 'text-slate-800'}`}>
                        Custom Style
                      </p>
                    </div>
                  </button>
                </div>

                {selectedStyleId === CUSTOM_STYLE_ID && (
                  <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white p-4 rounded-2xl border border-indigo-100 shadow-sm space-y-3">
                      <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Style Description</label>
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="e.g., 'Modern architect style, black turtleneck, warm wood and glass background, moody lighting'"
                        className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                )}
              </section>

              <button
                disabled={isGenerating}
                onClick={handleGenerate}
                className="group relative w-full py-5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-[1.5rem] font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-slate-200 overflow-hidden active:scale-[0.99]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/10 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
                {isGenerating ? (
                  <>
                    <Loader2 size={22} className="animate-spin" />
                    <span className="animate-pulse">Building Headshot...</span>
                  </>
                ) : (
                  <>
                    <Wand2 size={22} className="text-indigo-400" />
                    <span>Generate Professional Result</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Master Preview & Output */}
        <div className="lg:col-span-7 flex flex-col space-y-8">
          <div className="bg-white rounded-[3rem] border border-slate-200 p-8 lg:p-10 flex flex-col shadow-xl min-h-[600px] relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-50/50 rounded-full blur-3xl -ml-24 -mb-24"></div>

            {!resultImage && !isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-6 relative z-10">
                <div className="w-28 h-28 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 border border-slate-100 shadow-inner">
                  <ImageIcon size={56} />
                </div>
                <div className="space-y-3">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Your New Profile Awaits</h2>
                  <p className="text-slate-500 max-w-[340px] mx-auto text-sm leading-relaxed">
                    Transform your casual photos into studio-quality professional headshots in seconds. High-res output ready for LinkedIn.
                  </p>
                </div>
                <div className="flex gap-2 text-[10px] font-black uppercase tracking-tighter text-slate-400">
                  <span className="px-3 py-1 bg-slate-50 rounded-full">4K Resolution</span>
                  <span className="px-3 py-1 bg-slate-50 rounded-full">Pro Lighting</span>
                  <span className="px-3 py-1 bg-slate-50 rounded-full">Smart Retouch</span>
                </div>
              </div>
            ) : isGenerating && !resultImage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-8 relative z-10">
                <div className="relative">
                  <div className="w-32 h-32 border-[6px] border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-50">
                      <Sparkles size={32} className="text-indigo-600 animate-pulse" />
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Articulating Details...</h3>
                  <div className="flex flex-col gap-2">
                    <p className="text-slate-500 text-sm">Synthesizing clothing textures and studio lighting.</p>
                    <div className="w-48 h-1 bg-slate-100 rounded-full mx-auto overflow-hidden">
                      <div className="h-full bg-indigo-600 animate-progress"></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : resultImage ? (
              <div className="space-y-8 flex-1 flex flex-col relative z-10 animate-in fade-in duration-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-100">
                      <Sparkles size={18} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">Refined Headshot</h2>
                      <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">Enhanced & Optimized</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-full transition-all shadow-lg shadow-indigo-100 font-bold text-sm"
                  >
                    <Download size={18} />
                    Download 4K
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
                  <div className="relative group">
                    <div className="rounded-[2.5rem] overflow-hidden aspect-[4/5] bg-slate-100 border-4 border-white shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] ring-1 ring-slate-200">
                      <img 
                        src={resultImage} 
                        alt="AI Headshot Result" 
                        className={`w-full h-full object-cover transition-all duration-500 ${isGenerating ? 'opacity-50 blur-sm' : 'opacity-100'}`} 
                      />
                      {isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[2px]">
                          <Loader2 className="animate-spin text-indigo-600" size={48} />
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-4 -left-4 -right-4 flex justify-center gap-2 px-6">
                      <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white shadow-xl flex gap-3 text-[11px] font-bold text-slate-600">
                        <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500"/> Lighting Corrected</span>
                        <div className="w-px bg-slate-200"></div>
                        <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500"/> Retouched</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 pt-4">
                    <div className="p-6 bg-slate-50/80 backdrop-blur-sm rounded-[2rem] border border-white shadow-sm space-y-5">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Post-Edit Console</h4>
                        <p className="text-[11px] text-slate-500">Not quite right? Instruct the AI to make specific adjustments.</p>
                      </div>
                      <div className="relative">
                        <textarea
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          placeholder="e.g., 'Make my hair slightly shorter' or 'Change the background to evening city lights'..."
                          className="w-full p-4 pr-12 rounded-2xl bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none h-36 resize-none shadow-inner"
                          disabled={isGenerating}
                        />
                        <button
                          onClick={handleEdit}
                          disabled={!editPrompt || isGenerating}
                          className="absolute bottom-4 right-4 p-3 bg-slate-900 text-white rounded-xl hover:bg-black disabled:bg-slate-300 transition-all shadow-lg shadow-slate-200 active:scale-95"
                        >
                          <ArrowRight size={20} />
                        </button>
                      </div>
                    </div>

                    {history.length > 1 && (
                      <div className="space-y-4">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Recent Generations</h4>
                        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                          {history.slice(1, 5).map((h) => (
                            <button 
                              key={h.id} 
                              className="flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-md hover:scale-105 transition-transform ring-1 ring-slate-100" 
                              onClick={() => setResultImage(h.resultUrl)}
                            >
                              <img src={h.resultUrl} className="w-full h-full object-cover" alt="History" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            {error && (
              <div className="mt-8 p-5 bg-red-50 border border-red-100 rounded-[1.5rem] flex items-start gap-4 text-red-700 animate-in fade-in slide-in-from-bottom-2 duration-300 relative z-20">
                <AlertCircle size={24} className="mt-0.5 flex-shrink-0 text-red-500" />
                <div className="space-y-1">
                  <p className="font-black text-sm uppercase tracking-wide">Processing Error</p>
                  <p className="text-sm opacity-80 font-medium">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-400">
          <div className="flex items-center gap-2">
            <Camera size={20} />
            <span className="text-sm font-bold tracking-tight text-slate-900">ProShot Studio AI</span>
          </div>
          <p className="text-xs font-medium max-w-xs text-center md:text-left">
            Elevating professional presence through Generative AI. All generations are processed securely.
          </p>
          <div className="flex gap-6 text-xs font-bold uppercase tracking-widest">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes progress {
          0% { width: 0%; transform: translateX(-100%); }
          50% { width: 70%; transform: translateX(0%); }
          100% { width: 100%; transform: translateX(100%); }
        }
        .animate-progress {
          animation: progress 2s infinite ease-in-out;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;
