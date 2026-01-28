import React from 'react';
import { BookOpen, Brain, LayoutDashboard, Menu, X, BarChart, Database, Check } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isContextLoaded: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, setIsOpen, isContextLoaded }) => {
  const menuItems = [
    { id: 'home', label: 'Diagnóstico', icon: LayoutDashboard },
    { id: 'study', label: 'Guía Digital', icon: BookOpen },
    { id: 'quiz', label: 'Simulador', icon: Brain },
  ];

  return (
    <>
      {/* Mobile Header - Highest Z-index to stay accessible */}
      <div className="md:hidden bg-slate-950/90 backdrop-blur-md border-b border-white/10 text-white p-4 flex justify-between items-center fixed w-full z-50 top-0 left-0 safe-top">
        <span className="font-bold text-lg tracking-tight flex items-center">
            <span className="w-2 h-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
            EGEL+ MERCA
        </span>
        <button onClick={() => setIsOpen(!isOpen)} className="text-slate-300 hover:text-white p-2 active:scale-95 transition-transform">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Sidebar Container - Below header on mobile (z-40) */}
      <div className={`
        fixed md:static inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-white/5 text-slate-100 transform transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1)
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
        flex flex-col h-full pt-24 md:pt-0 shadow-2xl md:shadow-none
      `}>
        <div className="p-8 hidden md:block">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            EGEL+ <span className="text-blue-500">MERCA</span>
          </h1>
          <div className="flex items-center mt-2 space-x-2">
             <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">Beta</span>
             <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Entrenador IA</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-2 overflow-y-auto">
          <div className="px-4 pb-2 mb-2 border-b border-white/5 md:hidden">
              <p className="text-xs text-slate-500 font-bold uppercase">Menú Principal</p>
          </div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id as ViewState);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-4 md:py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' 
                    : 'hover:bg-white/5 text-slate-400 hover:text-white'
                  }`}
              >
                <Icon size={20} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                <span className="font-medium">{item.label}</span>
                {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-l-full"></div>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className={`bg-gradient-to-br ${isContextLoaded ? 'from-green-900/40 to-slate-900' : 'from-slate-800 to-slate-900'} border ${isContextLoaded ? 'border-green-500/30' : 'border-white/10'} rounded-2xl p-5 shadow-lg transition-all`}>
            <div className="flex items-center space-x-3 mb-2">
              <div className="relative">
                <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-pulse border-2 border-slate-800 ${isContextLoaded ? 'bg-green-400' : 'bg-blue-500'}`}></span>
                <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center border border-white/10">
                   {isContextLoaded ? <Database size={20} className="text-green-400" /> : <Brain size={20} className="text-blue-400" />}
                </div>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">
                    {isContextLoaded ? 'Base de Datos' : 'Gemini Pro'}
                </p>
                <p className={`text-[10px] uppercase font-bold flex items-center ${isContextLoaded ? 'text-green-400' : 'text-slate-400'}`}>
                    {isContextLoaded ? (
                        <>
                            <Check size={10} className="mr-1" />
                            Acoplada
                        </>
                    ) : 'Tutor Activo'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;