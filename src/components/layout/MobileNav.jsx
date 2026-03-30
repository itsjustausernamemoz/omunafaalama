import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PawPrint, Tag, Tags, CircleDollarSign, FileText, Users, Settings } from 'lucide-react';

export default function MobileNav() {
  const navItems = [
    { name: 'Dash', path: '/', icon: LayoutDashboard },
    { name: 'Animals', path: '/animals', icon: Tag },
    { name: 'Livestock', path: '/livestock', icon: PawPrint },
    { name: 'Sales', path: '/sales', icon: Tags },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Staff', path: '/employees', icon: Users },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-earth text-sand border-t border-earth-lt z-30 flex items-center justify-around h-16 px-2 shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
      {navItems.map(item => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all ${
              isActive ? 'text-white border-t-2 border-gold -mt-[2px]' : 'text-earth-lt'
            }`
          }
        >
          <item.icon className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase tracking-tighter">{item.name}</span>
        </NavLink>
      ))}
      <NavLink
        to="/settings"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all ${
            isActive ? 'text-white border-t-2 border-gold -mt-[2px]' : 'text-earth-lt'
          }`
        }
      >
        <Settings className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-tighter">Set</span>
      </NavLink>
    </div>
  );
}
