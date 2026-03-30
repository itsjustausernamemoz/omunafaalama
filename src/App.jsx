import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import MobileNav from './components/layout/MobileNav';
import ErrorBoundary from './components/ui/ErrorBoundary';

import Dashboard from './pages/Dashboard';
import Livestock from './pages/Livestock';
import Animals from './pages/Animals';
import Sales from './pages/Sales';
import Cashflow from './pages/Cashflow';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Employees from './pages/Employees';

import Landing from './pages/Landing';
import Tutorial from './components/ui/Tutorial';
import { useFarm } from './context/FarmContext';

function App() {
  const { user, isInitializing, showTutorial } = useFarm();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-earth border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Landing />;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-cream flex flex-col lg:flex-row relative">
        <Tutorial />
        <Sidebar />
        <div className="flex-1 lg:ml-[260px] flex flex-col min-h-screen pb-16 lg:pb-0">
          <Topbar />
          <main className="flex-1 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/livestock" element={<Livestock />} />
              <Route path="/animals" element={<Animals />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/cashflow" element={<Cashflow />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/employees" element={<Employees />} />
            </Routes>
          </main>
        </div>
        <MobileNav />
      </div>
    </ErrorBoundary>
  );
}

export default App;
