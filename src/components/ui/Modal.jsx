import React from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className={clsx("relative bg-white rounded-xl shadow-xl w-full mx-auto overflow-hidden flex flex-col max-h-[90vh]", maxWidth)}>
        <div className="flex items-center justify-between p-5 border-b border-app-border bg-sand/20">
          <h2 className="font-playfair text-xl font-bold text-earth">{title}</h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-black/5 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-app-text-2" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
