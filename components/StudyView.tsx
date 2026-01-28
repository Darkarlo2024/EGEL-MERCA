import React, { useState, useRef } from 'react';
import TopicSelector from './TopicSelector';
import { fetchStudyGuide } from '../services/geminiService';
import { StudyGuideContent } from '../types';
import { Loader2, ArrowLeft, BookOpenCheck, BrainCircuit, ArrowRight, Sparkles, Upload, FileText, Trash2, Check, Clipboard, X } from 'lucide-react';

interface StudyViewProps {
  onStartQuiz: (topic: string) => void;
  contextFile: { data: string; mimeType: string; name: string } | null;
  setContextFile: (file: { data: string; mimeType: string; name: string } | null) => void;
}

const StudyView: React.FC<StudyViewProps> = ({ onStartQuiz, contextFile, setContextFile }) => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState<StudyGuideContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate type (basic)
    if (!['application/pdf', 'text/plain', 'text/csv'].includes(file.type)) {
      alert("Por favor sube un archivo PDF, TXT o CSV.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target?.result as string;
      // Extract the actual base64 data (remove "data:application/pdf;base64," prefix)
      const data = base64String.split(',')[1];
      
      setContextFile({
        data: data,
        mimeType: file.type,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const handlePasteSubmit = () => {
      if (!pastedText.trim()) return;
      
      // Convert text to base64
      // We use unescape(encodeURIComponent(str)) to handle UTF-8 chars in btoa
      const base64Data = window.btoa(unescape(encodeURIComponent(pastedText)));
      
      setContextFile({
          data: base64Data,
          mimeType: 'text/plain',
          name: 'Texto Pegado Manualmente'
      });
      setIsPasteModalOpen(false);
      setPastedText('');
  };

  const handleTopicSelect = async (topic: string) => {
    setSelectedTopic(topic);
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStudyGuide(topic, contextFile);
      setGuide(data);
    } catch (err) {
      setError("Hubo un error al generar la guía. Por favor intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetView = () => {
    setSelectedTopic(null);
    setGuide(null);
    setError(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px]">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
          <Loader2 className="w-16 h-16 text-blue-500 animate-spin mb-4 relative z-10" />
        </div>
        <h3 className="text-xl font-bold text-white mt-6">Consultando al Tutor IA...</h3>
        <p className="text-slate-400 mt-2 text-center max-w-md">
          {contextFile ? `Analizando "${contextFile.name}" y estructurando la guía...` : `Analizando "${selectedTopic}" para EGEL Plus...`}
        </p>
      </div>
    );
  }

  if (guide && selectedTopic) {
    return (
      <div className="max-w-4xl mx-auto animate-fadeIn">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={resetView}
            className="flex items-center text-slate-400 hover:text-white transition-colors font-medium group"
          >
            <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Volver a Temas
          </button>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden mb-8 shadow-2xl">
          {/* Header with Gradient */}
          <div className="relative overflow-hidden px-8 py-10">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/40 to-slate-900/40"></div>
            <div className="absolute top-0 right-0 p-10 bg-blue-500/10 blur-[100px] rounded-full w-64 h-64"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400 border border-blue-500/20">
                    <BookOpenCheck size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-400">Guía de Estudio</span>
                </div>
                {contextFile && (
                   <span className="bg-green-500/20 text-green-400 text-[10px] uppercase font-bold px-2 py-1 rounded border border-green-500/30 flex items-center gap-1">
                     <Check size={12} />
                     Basado en documento
                   </span>
                )}
              </div>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight text-white">{guide.title}</h2>
            </div>
          </div>
          
          <div className="p-8 prose prose-invert prose-lg max-w-none">
            {/* Improved formatting logic */}
             {guide.content.split('\n').map((line, idx) => {
                // Header styling
                if (line.startsWith('### ')) {
                  return (
                    <div key={idx} className="mt-10 mb-6 flex items-center">
                       <h3 className="text-2xl font-bold text-white m-0 border-b border-white/10 pb-2 w-full">
                         {line.replace('### ', '')}
                       </h3>
                    </div>
                  );
                }
                // Bullet points
                if (line.trim().startsWith('- ')) {
                  return (
                    <li key={idx} className="ml-4 text-slate-300 my-3 list-none flex items-start group">
                      <span className="text-blue-500 mr-3 mt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">•</span>
                      <span className="flex-1 leading-relaxed" dangerouslySetInnerHTML={{ 
                        __html: line.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold border-b border-blue-500/30 pb-0.5">$1</strong>') 
                      }} />
                    </li>
                  );
                }
                // Standard Paragraphs
                if (line.trim().length > 0) {
                   const parts = line.split(/(\*\*.*?\*\*)/g);
                   return (
                     <p key={idx} className="mb-6 text-slate-300 leading-8 text-lg font-light">
                       {parts.map((part, i) => {
                         if (part.startsWith('**') && part.endsWith('**')) {
                           return <strong key={i} className="font-bold text-blue-200">{part.slice(2, -2)}</strong>;
                         }
                         return part;
                       })}
                     </p>
                   );
                }
                return null;
             })}
          </div>
        </div>

        {/* Action Button */}
        <div className="relative group">
           <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
           <div className="relative flex flex-col items-center justify-center p-8 bg-slate-900 rounded-2xl border border-white/10 text-center space-y-6">
            <div className="p-4 bg-slate-800 rounded-full shadow-inner border border-white/5">
              <BrainCircuit size={32} className="text-blue-400" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">¿Listo para practicar?</h3>
              <p className="text-slate-400 max-w-lg mx-auto">Pon a prueba tu conocimiento sobre "{selectedTopic}" con un simulacro breve de 5 preguntas tipo CENEVAL.</p>
            </div>
            <button
              onClick={() => onStartQuiz(selectedTopic)}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all flex items-center transform hover:-translate-y-1"
            >
              <Sparkles size={18} className="mr-2" />
              Iniciar Simulacro
              <ArrowRight size={18} className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Paste Modal */}
      {isPasteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
              <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[80vh]">
                  <div className="p-4 border-b border-white/10 flex justify-between items-center">
                      <h3 className="text-lg font-bold text-white">Pegar Contenido de Guía</h3>
                      <button onClick={() => setIsPasteModalOpen(false)} className="text-slate-400 hover:text-white">
                          <X size={24} />
                      </button>
                  </div>
                  <div className="p-4 flex-1 overflow-hidden flex flex-col">
                      <p className="text-sm text-slate-400 mb-2">Pega aquí el texto de tu PDF, notas o guía de estudio. La IA lo usará como base.</p>
                      <textarea 
                        className="w-full flex-1 bg-slate-950 border border-white/10 rounded-xl p-4 text-slate-300 focus:outline-none focus:border-blue-500 resize-none text-sm"
                        placeholder="Pega el texto aquí..."
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                      ></textarea>
                  </div>
                  <div className="p-4 border-t border-white/10 flex justify-end gap-3">
                      <button 
                        onClick={() => setIsPasteModalOpen(false)}
                        className="px-4 py-2 text-slate-400 hover:text-white font-medium"
                      >
                          Cancelar
                      </button>
                      <button 
                        onClick={handlePasteSubmit}
                        disabled={!pastedText.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg"
                      >
                          Acoplar Contenido
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Guía de Estudio</h2>
          <p className="text-slate-400 mt-2 text-lg">Genera material de estudio inteligente.</p>
        </div>

        {/* File Upload / Paste Section */}
        <div className={`
            border transition-all duration-300 rounded-xl flex items-center gap-2 shadow-lg max-w-md w-full md:w-auto overflow-hidden relative
            ${contextFile ? 'bg-green-500/5 border-green-500/20 p-2 md:p-3' : 'bg-slate-900 border-white/10 p-2 md:p-3'}
        `}>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".pdf,.txt,.csv"
          />
          
          {!contextFile ? (
            <>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors flex-1 justify-center whitespace-nowrap"
              >
                <Upload size={16} />
                Subir PDF/TXT
              </button>
              <button 
                onClick={() => setIsPasteModalOpen(true)}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-3 py-2 rounded-lg transition-colors flex-1 justify-center whitespace-nowrap"
              >
                <Clipboard size={16} />
                Pegar Texto
              </button>
            </>
          ) : (
             <>
              <div className="absolute inset-0 bg-green-500/5 pointer-events-none"></div>
              <div className="bg-green-500/20 p-2 rounded-lg text-green-400 relative z-10 hidden md:block">
                <FileText size={20} />
              </div>
              <div className="flex-1 relative z-10 overflow-hidden min-w-0 px-2">
                <p className="text-sm font-bold text-white truncate">{contextFile.name}</p>
                <p className="text-xs text-green-400 flex items-center gap-1 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0"></span>
                    Base de datos acoplada
                </p>
              </div>
              <button 
                onClick={() => {
                  setContextFile(null);
                  if(fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 p-2 rounded-lg transition-colors relative z-10 shrink-0"
              >
                <Trash2 size={16} />
              </button>
             </>
          )}
        </div>
      </div>
      
      {error && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 mb-6 flex items-center">
           <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
           {error}
        </div>
      )}

      <TopicSelector onSelectTopic={handleTopicSelect} />
    </div>
  );
};

export default StudyView;