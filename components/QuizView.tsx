import React, { useState, useEffect, useRef } from 'react';
import TopicSelector from './TopicSelector';
import { fetchQuizQuestions } from '../services/geminiService';
import { Question, QuizResult } from '../types';
import { Loader2, CheckCircle2, XCircle, AlertCircle, ArrowRight, RotateCcw, Target, Sparkles, Play, Clock, Save, FileCheck } from 'lucide-react';

interface QuizViewProps {
  initialTopic: string | null;
  onClearTopic: () => void;
  onSaveResult: (result: QuizResult) => void;
  contextFile?: { data: string; mimeType: string; name: string } | null;
}

const QuizView: React.FC<QuizViewProps> = ({ initialTopic, onClearTopic, onSaveResult, contextFile }) => {
  const [quizState, setQuizState] = useState<'selection' | 'loading' | 'active' | 'review'>('selection');
  const [topic, setTopic] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimed, setIsTimed] = useState(false);

  // Auto-start if initialTopic is provided
  useEffect(() => {
    if (initialTopic) {
      startQuiz(initialTopic, true); // Default to timed for quick start
    } else {
      setQuizState('selection');
    }
  }, [initialTopic]);

  // Timer Logic
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (quizState === 'active' && isTimed && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [quizState, isTimed, timeLeft]);

  const startQuiz = async (selectedTopic: string, timed: boolean = false) => {
    setTopic(selectedTopic);
    setIsTimed(timed);
    setQuizState('loading');
    
    // Set 2 minutes per question roughly, e.g., 5 questions = 10 mins (600s)
    const questionCount = 5; 
    setTimeLeft(questionCount * 120); 

    try {
      const qs = await fetchQuizQuestions(selectedTopic, questionCount, 'tipo CENEVAL', contextFile);
      setQuestions(qs);
      setUserAnswers(new Array(qs.length).fill(-1));
      setCurrentIdx(0);
      setScore(0);
      setShowExplanation(false);
      setQuizState('active');
    } catch (e) {
      console.error(e);
      alert("Error generando el simulador. Puede que la IA esté saturada, intenta de nuevo.");
      setQuizState('selection');
      onClearTopic();
    }
  };

  const finishQuiz = () => {
    setQuizState('review');
    // Calculate final score based on current state answers
    // Note: If time runs out, unanswered questions are wrong.
    let finalScore = 0;
    questions.forEach((q, idx) => {
        if (userAnswers[idx] === q.correctIndex) finalScore++;
    });
    setScore(finalScore);

    // Save to history
    onSaveResult({
        date: new Date().toISOString(),
        topic: topic,
        score: finalScore,
        totalQuestions: questions.length,
        percentage: Math.round((finalScore / questions.length) * 100)
    });
  };

  const handleAnswer = (optionIndex: number) => {
    if (showExplanation) return; 
    
    const newAnswers = [...userAnswers];
    newAnswers[currentIdx] = optionIndex;
    setUserAnswers(newAnswers);
    setShowExplanation(true);

    if (optionIndex === questions[currentIdx].correctIndex) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(c => c + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const resetQuiz = () => {
    setQuizState('selection');
    setQuestions([]);
    setUserAnswers([]);
    setScore(0);
    onClearTopic();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (quizState === 'selection') {
    return (
      <div className="space-y-8 animate-fadeIn pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Simulador CENEVAL</h2>
              <p className="text-slate-400 mt-2 text-lg">
                Entrenamiento de toma de decisiones bajo presión.
              </p>
            </div>
            
            {contextFile && (
                <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-lg flex items-center gap-3">
                    <div className="p-1.5 bg-green-500/20 rounded text-green-400">
                        <FileCheck size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-green-400 font-bold uppercase tracking-wider">Base de Datos Activa</p>
                        <p className="text-xs text-slate-300 truncate max-w-[150px]">{contextFile.name}</p>
                    </div>
                </div>
            )}
        </div>

        {/* Feature: Simulacro General Button */}
        <button
            onClick={() => startQuiz("Simulacro General", true)}
            className="w-full bg-gradient-to-r from-blue-600 to-teal-500 p-0.5 rounded-2xl shadow-xl hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1 group text-left relative overflow-hidden"
        >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="bg-slate-900/95 backdrop-blur-xl rounded-[15px] p-6 md:p-8 h-full flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <div className="flex items-center space-x-6">
                    <div className="p-4 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/40">
                        <Clock size={32} className="animate-pulse" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white group-hover:text-blue-300 transition-colors">Simulacro Cronometrado</h3>
                        <p className="text-slate-400 text-sm mt-1 max-w-md">
                          5 preguntas aleatorias, 10 minutos. 
                          {contextFile ? " Usando preguntas generadas desde tu documento." : " Simula las condiciones reales del examen EGEL Plus."}
                        </p>
                    </div>
                </div>
                <div className="bg-slate-800 p-3 rounded-full border border-white/10 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-lg">
                    <Play size={28} className="ml-1" fill="currentColor" />
                </div>
            </div>
        </button>

        <div className="relative py-4">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center">
                <span className="px-4 bg-slate-950 text-sm text-slate-500 font-bold uppercase tracking-widest">Entrenamiento por Área</span>
            </div>
        </div>

        <TopicSelector onSelectTopic={(t) => startQuiz(t, false)} />
      </div>
    );
  }

  if (quizState === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="relative">
          <div className="absolute inset-0 bg-teal-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
          <Loader2 className="w-16 h-16 text-teal-400 animate-spin mb-6 relative z-10" />
        </div>
        <h3 className="text-2xl font-bold text-white">Generando Casos...</h3>
        <p className="text-slate-500 mt-2 text-center max-w-xs mx-auto">
          {contextFile ? "Analizando tu documento base para crear preguntas personalizadas..." : `Construyendo escenarios prácticos sobre ${topic}.`}
        </p>
      </div>
    );
  }

  if (quizState === 'review') {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 py-10 animate-fadeIn px-4">
        <div className="relative bg-slate-900 p-8 md:p-10 rounded-3xl shadow-2xl border border-white/5 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-teal-500"></div>
          
          <h2 className="text-3xl font-bold text-white mb-2">Diagnóstico del Simulacro</h2>
          
          <div className="py-8">
            <div className={`text-7xl md:text-8xl font-black mb-4 inline-block bg-clip-text text-transparent bg-gradient-to-b ${percentage >= 70 ? 'from-green-400 to-green-600' : 'from-orange-400 to-orange-600'}`}>
              {percentage}%
            </div>
            <p className="text-xl text-slate-400">
              {score} aciertos de {questions.length} preguntas
            </p>
            {percentage < 60 && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm inline-block">
                    Se recomienda repasar la guía de estudio de este tema.
                </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row justify-center gap-4">
            <button
              onClick={resetQuiz}
              className="w-full md:w-auto flex items-center justify-center px-8 py-4 bg-white text-slate-900 rounded-xl hover:bg-slate-200 transition-colors font-bold shadow-lg"
            >
              <RotateCcw className="mr-2" size={20} />
              Finalizar y Guardar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const answered = showExplanation;
  const isCorrect = userAnswers[currentIdx] === currentQ.correctIndex;

  // Progress calculations
  const progressPercent = ((currentIdx) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn pb-24 md:pb-10">
      
      {/* Top Bar: Progress & Timer */}
      <div className="bg-slate-900/80 backdrop-blur border border-white/5 p-4 rounded-xl mb-6 flex items-center justify-between sticky top-20 md:top-4 z-30 shadow-lg">
         <div className="flex flex-col w-1/2 mr-4">
             <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
               <span>Progreso</span>
               <span>{currentIdx + 1} / {questions.length}</span>
             </div>
             <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-500 ease-out"
                 style={{ width: `${progressPercent}%` }}
               ></div>
             </div>
         </div>
         
         {isTimed && (
             <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border ${timeLeft < 60 ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse' : 'bg-slate-800 border-white/10 text-slate-300'}`}>
                <Clock size={16} />
                <span className="font-mono font-bold text-lg">{formatTime(timeLeft)}</span>
             </div>
         )}
      </div>

      {/* Header Info */}
      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <span className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="text-blue-500" />
          Caso Práctico
        </span>
        <span className="bg-slate-800 border border-white/10 text-slate-300 text-xs font-bold px-3 py-1 rounded-full">
          {currentQ.difficulty.toUpperCase()}
        </span>
      </div>

      {/* Question Card */}
      <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 overflow-hidden mb-6">
        <div className="p-6 md:p-10">
          <p className="text-lg md:text-2xl text-white font-medium leading-relaxed mb-8">
            {currentQ.stem}
          </p>

          <div className="space-y-4">
            {currentQ.options.map((opt, idx) => {
              let btnClass = "w-full text-left p-4 md:p-5 rounded-xl border transition-all duration-200 relative group ";
              
              if (answered) {
                if (idx === currentQ.correctIndex) {
                  btnClass += "border-green-500/50 bg-green-500/10 text-green-100";
                } else if (idx === userAnswers[currentIdx]) {
                  btnClass += "border-red-500/50 bg-red-500/10 text-red-100";
                } else {
                  btnClass += "border-white/5 bg-transparent text-slate-500 opacity-50";
                }
              } else {
                btnClass += "border-white/10 bg-white/5 hover:bg-white/10 hover:border-blue-500/50 text-slate-300 hover:text-white active:scale-[0.98]";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={answered}
                  className={btnClass}
                >
                  <div className="flex items-start">
                    <span className={`font-bold mr-4 flex-shrink-0 w-6 ${answered && idx === currentQ.correctIndex ? 'text-green-400' : 'text-slate-500 group-hover:text-blue-400'}`}>
                      {String.fromCharCode(65 + idx)})
                    </span>
                    <span className="flex-1 text-base md:text-lg">{opt}</span>
                    {answered && idx === currentQ.correctIndex && <CheckCircle2 className="text-green-500 ml-2 shrink-0" />}
                    {answered && idx === userAnswers[currentIdx] && idx !== currentQ.correctIndex && <XCircle className="text-red-500 ml-2 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation Footer */}
        {answered && (
          <div className={`p-6 md:p-8 border-t border-white/5 ${isCorrect ? 'bg-green-900/10' : 'bg-red-900/10'} animate-slideUp`}>
            <div className="flex items-start gap-4 mb-6">
              <div className={`p-2 rounded-lg shrink-0 ${isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                 <AlertCircle size={24} />
              </div>
              <div>
                <h4 className="font-bold text-white text-lg mb-2">Retroalimentación del Tutor</h4>
                <p className="text-slate-300 leading-relaxed text-base">{currentQ.explanation}</p>
              </div>
            </div>
            
            {/* Distractor Explanations */}
            {!isCorrect && (
               <div className="mt-6 pt-6 border-t border-white/5">
                 <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">¿Por qué fallaste?</p>
                 <div className="text-slate-400 bg-slate-950/50 p-4 rounded-xl border border-white/5 text-sm">
                    {/* Fallback if logic is complex, generally distractor explanation for chosen index */}
                    {currentQ.distractorExplanations[userAnswers[currentIdx]] || "Esta opción contiene errores conceptuales comunes identificados por el CENEVAL."}
                 </div>
               </div>
            )}

            <div className="mt-8 flex justify-end">
              <button
                onClick={nextQuestion}
                className="flex items-center w-full md:w-auto justify-center px-8 py-4 bg-white text-slate-900 rounded-xl hover:bg-slate-200 transition-colors font-bold shadow-[0_0_15px_rgba(255,255,255,0.1)] transform hover:-translate-y-0.5"
              >
                {currentIdx < questions.length - 1 ? 'Siguiente Pregunta' : 'Ver Resultados'}
                <ArrowRight className="ml-2" size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;