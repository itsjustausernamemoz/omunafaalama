import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { DEFAULT_FARM } from '../lib/defaultFarm';
import { calcFarm } from '../lib/calculations';
import { useSupabaseSync } from '../hooks/useSupabaseSync';
import { supabase } from '../lib/supabase';

const FarmContext = createContext();

export function FarmProvider({ children }) {
  const [farm, setFarm] = useState(DEFAULT_FARM);
  const [isInitializing, setIsInitializing] = useState(true);
  const [syncStatus, setSyncStatus] = useState('synced');
  const [user, setUser] = useState(null);
  const [showTutorial, setShowTutorial] = useState(false);

  // Auth Listener and Tutorial Trigger
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user && !localStorage.getItem('tutorial-completed')) {
        setShowTutorial(true);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user && !localStorage.getItem('tutorial-completed')) {
        setShowTutorial(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const completeTutorial = () => {
    setShowTutorial(false);
    localStorage.setItem('tutorial-completed', 'true');
  };

  // Load local data as temporary backup while initializing
  useEffect(() => {
    const saved = localStorage.getItem('farm-data');
    if (saved) {
      try {
        setFarm(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse local farm data', e);
      }
    }
    setIsInitializing(false);
  }, []);

  // Calculate whenever farm changes
  const computed = useMemo(() => calcFarm(farm), [farm]);

  // Local storage auto save (debounced)
  useEffect(() => {
    if (isInitializing) return;
    const timer = setTimeout(() => {
      localStorage.setItem('farm-data', JSON.stringify(farm));
    }, 1000);
    return () => clearTimeout(timer);
  }, [farm, isInitializing]);

  // Sync Status Listeners
  useEffect(() => {
    const handleOnline = () => setSyncStatus(prev => prev === 'offline' ? 'pending' : prev);
    const handleOffline = () => setSyncStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (!navigator.onLine) setSyncStatus('offline');

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Hook handles Supabase sync logic
  const { forceSync } = useSupabaseSync(farm, setFarm, setSyncStatus);

  return (
    <FarmContext.Provider value={{ 
      farm, setFarm, computed, syncStatus, setSyncStatus, 
      forceSync, isInitializing, user, setUser,
      showTutorial, setShowTutorial, completeTutorial
    }}>
      {children}
    </FarmContext.Provider>
  );
}

export function useFarm() {
  const context = useContext(FarmContext);
  if (!context) {
    throw new Error('useFarm must be used within a FarmProvider');
  }
  return context;
}
