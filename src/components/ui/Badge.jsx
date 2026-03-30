import React from 'react';
import { clsx } from 'clsx';
import { ENTERPRISE_EMOJIS } from '../../lib/formatters';

export default function Badge({ enterprise, type = 'enterprise', children, color }) {
  if (type === 'enterprise' && enterprise) {
    const bg = enterprise === 'sheep' ? 'bg-[#1565C0]/10 text-[#1565C0]' :
               enterprise === 'goat' ? 'bg-[#6A1B9A]/10 text-[#6A1B9A]' : 
               'bg-[#BF360C]/10 text-[#BF360C]';
    return (
      <span className={clsx("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold capitalize", bg)}>
        <span className="mr-1.5">{ENTERPRISE_EMOJIS[enterprise]}</span>
        {enterprise}
      </span>
    );
  }

  return (
    <span className={clsx("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold", color || "bg-app-border text-app-text-2")}>
      {children}
    </span>
  );
}
