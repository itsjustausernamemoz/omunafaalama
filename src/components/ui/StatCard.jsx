import { clsx } from 'clsx';
import { Info } from 'lucide-react';
import CustomTooltip from './CustomTooltip';

export default function StatCard({ title, value, variant = 'green', subtitle, tooltip }) {
  const variants = {
    green: 'border-t-[#2E7D32]',
    gold: 'border-t-[#C8960C]',
    blue: 'border-t-[#1565C0]',
    rust: 'border-t-[#C62828]',
    purple: 'border-t-[#6A1B9A]',
  };

  return (
    <div className={clsx("relative bg-white rounded-xl border border-app-border shadow-sm p-5 border-t-[3px] group", variants[variant])}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[13px] font-bold text-app-text-3 tracking-wider uppercase">{title}</h3>
        {tooltip && (
          <div className="relative group/tip cursor-help">
            <Info className="w-3.5 h-3.5 text-app-text-3/60 hover:text-earth transition-colors" />
            <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-earth text-white text-[10px] rounded-lg shadow-xl opacity-0 invisible group-hover/tip:opacity-100 group-hover/tip:visible transition-all z-50 leading-normal pointer-events-none">
              {tooltip}
              <div className="absolute top-full right-1 -mt-1 border-4 border-transparent border-t-earth" />
            </div>
          </div>
        )}
      </div>
      <p className="font-mono text-[28px] text-app-text font-bold leading-none mb-1">{value}</p>
      {subtitle && <p className="text-xs text-app-text-3 mt-1.5 font-medium">{subtitle}</p>}
    </div>
  );
}
