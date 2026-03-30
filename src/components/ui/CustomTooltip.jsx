import React from 'react';
import { fmt } from '../../lib/formatters';

export default function CustomTooltip({ active, payload, label, formatter }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white px-4 py-3 border border-app-border rounded-xl shadow-lg font-sans text-[13px] min-w-[160px]">
        {label && <p className="font-bold text-app-text mb-2.5 pb-2.5 border-b border-app-border/70">{label}</p>}
        <div className="space-y-2">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-app-text-2 capitalize font-medium">{entry.name}</span>
              </div>
              <span className="font-mono font-bold text-app-text">
                {formatter ? formatter(entry.value) : fmt(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}
