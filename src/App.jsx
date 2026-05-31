import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import DashboardTab from './DashboardTab';
import DailyLogTab from './DailyLogTab';
import WeeklyTab from './WeeklyTab';
import MilestonesTab from './MilestonesTab';
import Auth from './Auth';
import { enrich } from './utils';
import { supabase } from './supabaseClient';

export default function App() {
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('viewer'); // 'admin' or 'viewer'
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // --- AUTHENTICATION & RBAC ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkRole(session?.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      checkRole(session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkRole = async (user) => {
    if (!user) {
      setUserRole(null);
      return;
    }
    
    // Fetch the true role directly from the database
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (data && data.role === 'admin') {
      setUserRole('admin');
    } else {
      setUserRole('viewer');
      navigate('/dashboard', { replace: true }); // Force viewers to dashboard
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const { data: userEntries = [] } = useQuery({
    queryKey: ['dailyLogs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('daily_logs').select('*');
      if (error) {
        toast.error("Error fetching logs: " + error.message);
        throw error;
      }
      return data || [];
    },
    enabled: !!session, // only fetch if logged in
  });

  // --- REAL-TIME SUBSCRIPTION ---
  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel('daily_logs_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'daily_logs' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['dailyLogs'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, queryClient]);

  const addEntryMutation = useMutation({
    mutationFn: async (entry) => {
      if (userRole !== 'admin') throw new Error("Unauthorized");
      const { error } = await supabase.from('daily_logs').upsert([entry], { onConflict: 'date' });
      if (error) throw error;
      return entry;
    },
    onMutate: async (newEntry) => {
      await queryClient.cancelQueries({ queryKey: ['dailyLogs'] });
      const previousEntries = queryClient.getQueryData(['dailyLogs']);
      queryClient.setQueryData(['dailyLogs'], (old) => {
        const next = [...(old || [])];
        const idx = next.findIndex(e => e.date === newEntry.date);
        if (idx !== -1) next[idx] = newEntry; else next.push(newEntry);
        return next;
      });
      return { previousEntries };
    },
    onError: (err, newEntry, context) => {
      toast.error("Failed to save entry: " + err.message);
      queryClient.setQueryData(['dailyLogs'], context.previousEntries);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['dailyLogs'] });
    },
    onSuccess: () => {
      toast.success("Entry saved successfully!");
    }
  });

  const addEntry = (entry) => addEntryMutation.mutate(entry);

  const mergedData = useMemo(() => {
    return enrich([...userEntries]);
  }, [userEntries]);

  const stats = useMemo(() => {
    if (!mergedData.length) return { totalRevenue: 0, totalViews: 0, avgRPM: 0, avg7Rev: 0 };
    const latest = mergedData[mergedData.length - 1];
    const last30 = mergedData.slice(-30);
    const rpmSum = last30.reduce((s, e) => s + e.rpm, 0);
    return {
      totalRevenue: latest.cumRev || 0,
      totalViews: latest.cumViews || 0,
      avgRPM: last30.length ? rpmSum / last30.length : 0,
      avg7Rev: latest.avg7Rev || 0
    };
  }, [mergedData]);

  // --- RENDER ---
  if (!session) {
    return <Auth />;
  }

  // Filter Nav Items based on Role
  const allNavItems = [
    { id: 'dashboard',   path: '/dashboard',   label: 'Dashboard',   icon: 'dashboard' },
    { id: 'daily_log',   path: '/daily-log',   label: 'Daily Log',   icon: 'event_note' },
    { id: 'weekly',      path: '/weekly',      label: 'Weekly',      icon: 'bar_chart' },
    { id: 'milestones',  path: '/milestones',  label: 'Milestones',  icon: 'emoji_events' }
  ];

  const navItems = userRole === 'admin' 
    ? allNavItems 
    : allNavItems.filter(i => i.id === 'dashboard');

  return (
    <>
      <Toaster position="top-center" />
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-[#0c1322]/80 backdrop-blur-xl shadow-2xl shadow-[#070e1d]/50 bg-[#141b2b]">
        <div className="flex justify-between items-center px-4 md:px-6 py-4 w-full">
          <div className="text-xl font-bold tracking-tighter text-[#dce2f7] font-['Inter'] tracking-tight">WorshipGloryTracker</div>
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Desktop Nav Links */}
            <nav className="hidden md:flex gap-2 mr-4">
              {navItems.map(item => (
                <NavLink 
                  key={item.id} 
                  to={item.path}
                  className={({ isActive }) => `transition-colors px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'text-primary hover:bg-[#232a3a] font-semibold' : 'text-on-surface-variant hover:bg-[#232a3a]'
                  }`}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            
            {/* Profile & Sign Out (Visible on all devices) */}
            <div className="flex items-center gap-1 md:gap-2">
              <button 
                onClick={handleSignOut}
                className="text-error hover:bg-error/10 transition-colors active:scale-95 duration-200 p-2 md:px-3 md:py-1.5 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold"
                title="Sign Out"
              >
                <span className="material-symbols-outlined text-[20px] md:text-[18px]">logout</span>
                <span className="hidden md:inline">Sign Out</span>
              </button>
              <div className="w-8 h-8 rounded-full ml-1 md:ml-2 object-cover border-2 border-surface-container-high bg-primary-container/20 flex items-center justify-center text-primary font-bold text-sm uppercase" title={session.user.email}>
                  {session.user.email.substring(0,2)}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow w-full px-4 md:px-6 lg:px-8 pb-[100px] md:pb-8 pt-24">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardTab data={mergedData} stats={stats} />} />
          {userRole === 'admin' && (
            <>
              <Route path="/daily-log" element={<DailyLogTab data={mergedData} onAdd={addEntry} />} />
              <Route path="/weekly" element={<WeeklyTab data={mergedData} />} />
              <Route path="/milestones" element={<MilestonesTab stats={stats} />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {/* Bottom NavBar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 rounded-t-xl bg-[#0c1322]/90 backdrop-blur-lg border-t border-[#3c4a42]/15 shadow-[0_-4px_24px_rgba(7,14,29,0.8)]">
        <div className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 pb-safe">
          {navItems.map(item => (
            <NavLink 
              key={item.id}
              to={item.path}
              className={({ isActive }) => `flex flex-col items-center justify-center active:translate-y-0.5 duration-150 ${
                isActive 
                  ? 'text-primary bg-surface-container-low rounded-xl px-3 py-1' 
                  : 'text-on-surface-variant opacity-70 hover:text-primary transition-all'
              }`}
            >
              {({ isActive }) => (
                <>
                  <span 
                    className="material-symbols-outlined mb-1" 
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                  >
                    {item.icon}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
