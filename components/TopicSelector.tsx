import React, { useState, useMemo } from 'react';
import { EXAM_DATA } from '../constants';
import { ChevronRight, Search, BookOpen, Layers } from 'lucide-react';

interface TopicSelectorProps {
  onSelectTopic: (topic: string) => void;
}

const TopicSelector: React.FC<TopicSelectorProps> = ({ onSelectTopic }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter logic to show relevant sections based on search
  const filteredSections = useMemo(() => {
    if (!searchTerm.trim()) return EXAM_DATA.sections;

    const lowerTerm = searchTerm.toLowerCase();

    return EXAM_DATA.sections.map(section => {
      // Check if section matches
      if (section.name.toLowerCase().includes(lowerTerm)) return section;

      // Filter areas
      const matchingAreas = section.areas.map(area => {
        // Check if area matches
        if (area.name.toLowerCase().includes(lowerTerm)) return area;

        // Filter topics
        const matchingTopics = area.topics.filter(topic => 
          topic.toLowerCase().includes(lowerTerm)
        );

        if (matchingTopics.length > 0) {
          return { ...area, topics: matchingTopics };
        }
        return null;
      }).filter(Boolean);

      if (matchingAreas.length > 0) {
        return { ...section, areas: matchingAreas as any[] }; // simplified typing for internal logic
      }
      return null;
    }).filter(Boolean);
  }, [searchTerm]);

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-teal-600 rounded-xl blur opacity-25 group-focus-within:opacity-75 transition duration-500"></div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-4 border border-white/10 rounded-xl bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:ring-0 focus:bg-slate-800 transition-all sm:text-sm shadow-xl"
            placeholder="Buscar tema (ej. 'FODA', 'Publicidad', 'Precios')..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredSections.length === 0 ? (
        <div className="text-center py-16">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900 mb-4 border border-white/5">
             <Search className="text-slate-600" size={24} />
           </div>
           <p className="text-slate-500">No se encontraron temas para "{searchTerm}".</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredSections.map((section, sectionIdx) => (
            <div key={sectionIdx} className="bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
              <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex flex-wrap justify-between items-center gap-2">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Layers size={18} className="text-blue-400" />
                  </div>
                  <h3 className="font-bold text-white text-lg">{section.name}</h3>
                </div>
                <span className="text-xs font-bold bg-slate-800 border border-white/10 text-slate-300 px-3 py-1 rounded-full">
                  Peso: {section.weight}
                </span>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {section.areas.map((area, areaIdx) => (
                    <div key={areaIdx} className="space-y-4">
                      <h4 className="font-semibold text-slate-200 text-md flex items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-3 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></span>
                        {area.name}
                      </h4>
                      <div className="grid grid-cols-1 gap-2">
                        {area.topics.map((topic, topicIdx) => (
                          <button
                            key={topicIdx}
                            onClick={() => onSelectTopic(topic)}
                            className="group flex items-center justify-between text-left text-sm px-4 py-3 rounded-xl bg-white/5 hover:bg-blue-600 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-transparent transition-all duration-200 text-slate-400 hover:text-white"
                          >
                            <span className="truncate pr-2">{topic}</span>
                            <ChevronRight size={14} className="opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all text-white" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopicSelector;