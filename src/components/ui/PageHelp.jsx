import React, { useState } from 'react';
import { HelpCircle, X, ChevronRight, MousePointer2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function PageHelp({ title, description, steps }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-8">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-sand/20 border border-app-border rounded-xl text-earth hover:bg-white transition-all group"
        >
          <HelpCircle className="w-4 h-4 group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-wider">How to use this page</span>
        </button>
      ) : (
        <div className="bg-white rounded-2xl border border-app-border shadow-md overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-earth rounded-xl flex items-center justify-center text-white">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-playfair text-lg font-bold text-earth">{title}</h3>
                  <p className="text-sm text-app-text-3">{description}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 text-app-text-3 hover:bg-sand/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-sand/30">
              {steps.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-sand/30 rounded-full flex items-center justify-center text-[10px] font-black text-earth">
                    {i + 1}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-earth uppercase tracking-tight">{s.title}</h4>
                    <p className="text-[11px] text-app-text-3 leading-relaxed">{s.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-sand/10 px-6 py-2 flex items-center justify-between">
             <span className="text-[10px] font-bold text-app-text-3 uppercase tracking-widest italic flex items-center gap-1.5">
               <MousePointer2 className="w-3 h-3" /> Quick Tip
             </span>
             <p className="text-[10px] text-earth font-medium italic">All changes are automatically synced to the cloud.</p>
          </div>
        </div>
      )}
    </div>
  );
}
