import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_FARM } from '../lib/defaultFarm';
import toast from 'react-hot-toast';

export function useSupabaseSync(farm, setFarm, setSyncStatus) {
  const isInitialLoad = useRef(true);
  const lastSyncedRef = useRef(null);
  const authChecked = useRef(false);

  // 1. On mount: load from Supabase if configured & user logged in
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      isInitialLoad.current = false;
      return;
    }

    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await loadFromSupabase(session.user.id);
      }
      authChecked.current = true;
      isInitialLoad.current = false;
    };

    const loadFromSupabase = async (userId) => {
      try {
        const { data, error } = await supabase
          .from('farms')
          .select('data')
          .eq('user_id', userId)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching from Supabase', error);
          return;
        }

        if (data && data.data) {
          setFarm(data.data);
          lastSyncedRef.current = JSON.stringify(data.data);
          toast.success('Synced with cloud data');
        } else {
          // If no cloud data found for this authenticated user,
          // reset to DEFAULT_FARM so they don't see Guest data.
          setFarm(DEFAULT_FARM);
          lastSyncedRef.current = JSON.stringify(DEFAULT_FARM);
        }
      } catch (e) {
        console.error('Supabase load error', e);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN') {
        await loadFromSupabase(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        lastSyncedRef.current = null;
      }
    });

    return () => subscription.unsubscribe();
  }, [setFarm]);

  // 2. side-sync normalized tables
  const syncNormalizedTables = async (farm, userId) => {
    try {
      // 2a. Sales
      if (farm.sales && farm.sales.length > 0) {
        const salesData = farm.sales.map(s => ({
          id: s.id,
          user_id: userId,
          farm_id: farm.id,
          date: s.date,
          enterprise: s.enterprise,
          sale_type: s.saleType,
          buyer: s.buyer,
          head_count: s.headCount,
          avg_weight_kg: s.avgWeightKg,
          price_per_kg: s.pricePerKg,
          total_amount: s.totalAmount,
          notes: s.notes
        }));
        await supabase.from('sales').upsert(salesData, { onConflict: 'id' });
      }

      // 2b. Iterate Enterprises for Purchases and Health
      const purchaseBatch = [];
      const healthBatch = [];

      ['sheep', 'goat', 'cattle'].forEach(ent => {
        const data = farm.livestock?.[ent];
        if (!data) return;

        // Purchases
        (data.purchases || []).forEach(p => {
          purchaseBatch.push({
            id: p.id,
            user_id: userId,
            farm_id: farm.id,
            date: p.date,
            enterprise: ent,
            description: p.description,
            count: p.count,
            total_value: p.totalValue
          });
        });

        // Health Logs
        (data.healthLog || []).forEach(h => {
          healthBatch.push({
            id: h.id,
            user_id: userId,
            farm_id: farm.id,
            date: h.date,
            enterprise: ent,
            description: h.description,
            cost: h.cost
          });
        });
      });

      if (purchaseBatch.length > 0) {
        await supabase.from('livestock_purchases').upsert(purchaseBatch, { onConflict: 'id' });
      }
      if (healthBatch.length > 0) {
        await supabase.from('health_logs').upsert(healthBatch, { onConflict: 'id' });
      }

      // 2c. Animals
      if (farm.animals && farm.animals.length > 0) {
        const animalsData = farm.animals.map(a => ({
          id: a.id,
          user_id: userId,
          farm_id: farm.id,
          eartag: a.eartag,
          species: a.species,
          breed: a.breed,
          sex: a.sex,
          dob: a.dob,
          status: a.status,
          notes: a.notes
        }));
        await supabase.from('animals').upsert(animalsData, { onConflict: 'id' });
      }

      // 2d. Birth Records
      if (farm.birthRecords && farm.birthRecords.length > 0) {
        const birthsData = farm.birthRecords.map(b => ({
          id: b.id,
          user_id: userId,
          farm_id: farm.id,
          date: b.date,
          species: b.species,
          dam_eartag: b.damEartag,
          sire_eartag: b.sireEartag,
          offspring_count: b.offspringCount,
          notes: b.notes
        }));
        await supabase.from('birth_records').upsert(birthsData, { onConflict: 'id' });
      }

      // 2e. Employees
      if (farm.employees && farm.employees.length > 0) {
        const employeesData = farm.employees.map(e => ({
          id: e.id,
          user_id: userId,
          farm_id: farm.id,
          name: e.name,
          role: e.role,
          start_date: e.startDate,
          monthly_salary: e.monthlySalary,
          notes: e.notes
        }));
        await supabase.from('employees').upsert(employeesData, { onConflict: 'id' });
      }

    } catch (err) {
      console.error('Deep Sync Error:', err);
      // We don't block the main sync if deep sync fails
    }
  };

  // 3. Debounced save (3000ms) on farm change
  useEffect(() => {
    if (isInitialLoad.current || !navigator.onLine) return;
    
    const timer = setTimeout(async () => {
      const currentData = JSON.stringify(farm);
      if (currentData === lastSyncedRef.current) {
        setSyncStatus('synced');
        return;
      }

      if (!isSupabaseConfigured()) return;

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setSyncStatus('offline');
        return;
      }

      setSyncStatus('syncing');
      try {
        const { error } = await supabase.from('farms').upsert({
          id: farm.id,
          user_id: session.user.id,
          name: farm.name || 'My Farm',
          data: farm,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });

        if (error) {
          console.error('Supabase save error', error);
          setSyncStatus('pending');
        } else {
          // Perform Side-Sync
          await syncNormalizedTables(farm, session.user.id);
          lastSyncedRef.current = currentData;
          setSyncStatus('synced');
        }
      } catch (e) {
        console.error('Sync error', e);
        setSyncStatus('pending');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [farm, setSyncStatus]);

  // 4. Force sync function
  const forceSync = async () => {
    if (!isSupabaseConfigured()) {
      toast.error('Supabase not configured');
      return;
    }
    if (!navigator.onLine) {
      toast.error('No internet connection');
      return;
    }

    setSyncStatus('syncing');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error('Please sign in to sync');
        setSyncStatus('offline');
        return;
      }

      const { error } = await supabase.from('farms').upsert({
        id: farm.id,
        user_id: session.user.id,
        name: farm.name || 'My Farm',
        data: farm,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

      if (error) {
        toast.error('Sync failed');
        setSyncStatus('pending');
      } else {
        await syncNormalizedTables(farm, session.user.id);
        lastSyncedRef.current = JSON.stringify(farm);
        setSyncStatus('synced');
        toast.success('Cloud sync complete');
      }
    } catch (e) {
      toast.error('Sync error');
      setSyncStatus('pending');
    }
  };

  return { forceSync };
}

