import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import StudyView from './components/StudyView';
import QuizView from './components/QuizView';
import { ViewState } from './types';
import { BarChart3, GraduationCap, Trophy, Play, ArrowUpRight, AlertTriangle, CheckCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useProgress } from './hooks/useProgress';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [quizTopic, setQuizTopic] = useState<string | null>(null);
  
  // State for uploaded context file (PDF/Text) - Now includes name
  const [contextFile, setContextFile] = useState<{data: string, mimeType: string, name: string} | null>(null);
  
  const { progress, saveResult } = useProgress();

  const handleNavigateToQuiz = (topic: string) => {
    setQuizTopic(topic);
    setCurrentView('quiz');
  };

  // Transform history for chart
  const chartData = progress.history.slice(-7).map((h, i) => ({
    name: `Sim ${i + 1}`,
    score: h.percentage
  }));

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="space-y-8 animate-fadeIn pb-24 md:pb-0">
            {/* Hero Section */}
            <div className="relative bg-slate-900 rounded-3xl p-6 md:p-12 border border-white/5 overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-600/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4"></div>

              <div className="relative z-10 max-w-2xl">
                <span className="inline-block py-1 px-3 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-4">
                  DIAGNÓSTICO EN TIEMPO REAL
                </span>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                  Tu nivel actual es:<br/>
                  <span className={`text-transparent bg-clip-text bg-gradient-to-r ${progress.level === 'Sobresaliente' ? 'from-green-400 to-emerald-400' : progress.level === 'Satisfactorio' ? 'from-blue-400 to-teal-400' : 'from-orange-400 to-red-400'}`}>
                    {progress.level.toUpperCase()}
                  </span>
                </h2>
                <p className="text-slate-400 text-lg mb-8 leading-relaxed hidden md:block">
                  Basado en tus últimos {progress.totalQuizzes} simulacros. 
                  {progress.level === 'Aún no satisfactorio' 
                    ? ' Necesitas reforzar áreas clave para asegurar el pase.' 
                    : ' Vas por buen camino, mantén el ritmo.'}
                </p>
                <button 
                  onClick={() => {
                      setQuizTopic(null);
                      setCurrentView('quiz');
                  }}
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-bold shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all transform hover:-translate-y-1 flex items-center justify-center"
                >
                  <Play fill="currentColor" size={16} className="mr-3" />
                  Continuar Entrenamiento
                </button>
              </div>
            </div>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="bg-slate-900/50 backdrop-blur-sm p-6 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-colors group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                      <GraduationCap size={24} />
                    </div>
                    <span className="text-slate-500 text-xs font-bold uppercase">Simulacros</span>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">{progress.totalQuizzes}</p>
                  <p className="text-slate-400 text-sm">Completados</p>
                </div>

                <div className="bg-slate-900/50 backdrop-blur-sm p-6 rounded-2xl border border-white/5 hover:border-teal-500/30 transition-colors group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-teal-500/10 rounded-xl text-teal-500 group-hover:bg-teal-500 group-hover:text-white transition-colors">
                      <Trophy size={24} />
                    </div>
                    <span className="text-slate-500 text-xs font-bold uppercase">Promedio</span>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">{progress.averageScore}%</p>
                  <p className="text-slate-400 text-sm">Efectividad Global</p>
                </div>

                <div className="bg-slate-900/50 backdrop-blur-sm p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                      <BarChart3 size={24} />
                    </div>
                    <span className="text-slate-500 text-xs font-bold uppercase">Áreas Débiles</span>
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">{progress.weakAreas.length}</p>
                  <p className="text-slate-400 text-sm">Detectadas</p>
                </div>
            </div>

            {/* Weak Areas Alerts */}
            {progress.weakAreas.length > 0 && (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-4">
                    <div className="p-3 bg-orange-500/20 rounded-full text-orange-400 shrink-0">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-white font-bold text-lg">Atención Requerida</h3>
                        <p className="text-slate-400 text-sm">Se ha detectado bajo rendimiento en: <span className="text-orange-300 font-semibold">{progress.weakAreas.slice(0, 3).join(', ')}</span>.</p>
                    </div>
                    <button 
                        onClick={() => setCurrentView('study')}
                        className="w-full md:w-auto px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-medium text-sm whitespace-nowrap"
                    >
                        Ir a Guía de Estudio
                    </button>
                </div>
            )}

            {/* Performance Chart */}
            <div className="bg-slate-900/50 backdrop-blur-sm p-6 md:p-8 rounded-3xl border border-white/5 h-80 md:h-96">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                Tendencia de Desempeño
                {progress.history.length > 1 && progress.history[progress.history.length-1].percentage > progress.history[progress.history.length-2].percentage && (
                    <span className="ml-3 text-xs font-normal text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20 flex items-center">
                    <ArrowUpRight size={12} className="mr-1" /> Mejorando
                    </span>
                )}
              </h3>
              {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 12}} 
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 12}} 
                        domain={[0, 100]} 
                      />
                      <Tooltip 
                        contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            borderRadius: '12px', 
                            border: '1px solid rgba(255,255,255,0.1)',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                            color: '#fff'
                        }}
                        itemStyle={{ color: '#60a5fa' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#3b82f6" 
                        strokeWidth={3} 
                        fillOpacity={1} 
                        fill="url(#colorScore)" 
                        activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
              ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                      <BarChart3 size={48} className="mb-4 opacity-20" />
                      <p>Completa tu primer simulacro para ver estadísticas.</p>
                  </div>
              )}
            </div>
          </div>
        );
      case 'study':
        return (
          <StudyView 
            onStartQuiz={handleNavigateToQuiz} 
            contextFile={contextFile} 
            setContextFile={setContextFile} 
          />
        );
      case 'quiz':
        return (
          <QuizView 
            initialTopic={quizTopic} 
            onClearTopic={() => setQuizTopic(null)} 
            onSaveResult={saveResult}
            contextFile={contextFile}
          />
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="flex min-h-screen font-sans bg-slate-950 text-slate-100 overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
        isContextLoaded={!!contextFile}
      />
      
      <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 overflow-y-auto h-screen scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <div className="max-w-6xl mx-auto">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;