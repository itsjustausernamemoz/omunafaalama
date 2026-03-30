import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PawPrint, Tags, CircleDollarSign, FileText, Settings, Tag, Users } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, category: 'INSIGHTS' },
    { name: 'Reports', path: '/reports', icon: FileText, category: 'INSIGHTS' },
    
    { name: 'Animal Register', path: '/animals', icon: Tag, category: 'OPERATIONS' },
    { name: 'Livestock Setup', path: '/livestock', icon: PawPrint, category: 'OPERATIONS' },
    
    { name: 'Sales Register', path: '/sales', icon: Tags, category: 'FINANCE' },
    { name: 'Cashflow', path: '/cashflow', icon: CircleDollarSign, category: 'FINANCE' },
    { name: 'Employees', path: '/employees', icon: Users, category: 'FINANCE' },
    
    { name: 'Settings', path: '/settings', icon: Settings, category: 'SYSTEM' },
  ];

  return (
    <div className="fixed top-0 left-0 w-[260px] h-screen bg-earth text-sand flex-col hidden lg:flex z-20">
      <div className="p-6 border-b border-earth-lt">
        <h1 className="font-playfair text-2xl text-white font-bold tracking-tight italic">Omunafaalama™</h1>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        {['INSIGHTS', 'OPERATIONS', 'FINANCE', 'SYSTEM'].map(category => (
          <div key={category} className="mb-6">
            <h3 className="px-6 text-xs text-earth-lt font-bold tracking-wider mb-2">{category}</h3>
            <ul>
              {navItems.filter(item => item.category === category).map(item => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center px-6 py-3 hover:bg-earth-mid transition-colors ${
                        isActive ? 'text-white bg-earth-mid border-l-[3px] border-gold' : 'text-sand border-l-[3px] border-transparent'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5 mr-3 opacity-90" />
                    <span className="font-medium text-[15px]">{item.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-earth-lt text-center text-xs text-earth-lt">
        Version 1.0.0
      </div>
    </div>
  );
}
