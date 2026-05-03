/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { auth, db, loginWithGoogle, testConnection } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { TasksList } from './components/TasksList';
import { Withdrawal } from './components/Withdrawal';
import { AuthScreen } from './components/AuthScreen';
import { motion, AnimatePresence } from 'motion/react';

export type View = 'dashboard' | 'tasks' | 'withdraw';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<View>('dashboard');

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const unsub = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserData(doc.data());
        }
      }, (err) => {
        console.error("Firestore sync error:", err);
      });
      return () => unsub();
    } else {
      setUserData(null);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-deep flex items-center justify-center p-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-accent-gold border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={loginWithGoogle} />;
  }

  return (
    <div className="min-h-screen bg-bg-deep font-sans text-text-dim pb-20 md:pb-0 flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 border-r border-border-dark bg-bg-card flex-col p-8 fixed h-full">
        <div className="mb-12">
          <h1 className="text-2xl font-serif italic text-accent-gold tracking-tighter">SocialVault</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">Engage & Earn</p>
        </div>
        
        <nav className="space-y-6 flex-1">
          <button 
            onClick={() => setActiveView('dashboard')}
            className={`flex items-center space-x-4 w-full text-left transition-all ${activeView === 'dashboard' ? 'text-accent-gold' : 'opacity-40 hover:opacity-100'}`}
          >
            {activeView === 'dashboard' && <div className="w-1.5 h-1.5 rounded-full bg-accent-gold" />}
            <span className="text-sm font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveView('tasks')}
            className={`flex items-center space-x-4 w-full text-left transition-all ${activeView === 'tasks' ? 'text-accent-gold' : 'opacity-40 hover:opacity-100'}`}
          >
            {activeView === 'tasks' && <div className="w-1.5 h-1.5 rounded-full bg-accent-gold" />}
            <span className="text-sm font-medium">Earn Hub</span>
          </button>
          <button 
            onClick={() => setActiveView('withdraw')}
            className={`flex items-center space-x-4 w-full text-left transition-all ${activeView === 'withdraw' ? 'text-accent-gold' : 'opacity-40 hover:opacity-100'}`}
          >
            {activeView === 'withdraw' && <div className="w-1.5 h-1.5 rounded-full bg-accent-gold" />}
            <span className="text-sm font-medium">Payouts</span>
          </button>
        </nav>

        <div className="mt-auto p-4 rounded-xl border border-border-dark bg-bg-deep/50">
          <p className="text-[10px] uppercase opacity-40 mb-1">Current Tier</p>
          <p className="text-xs font-serif italic">Vault Collector</p>
        </div>
      </aside>

      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <Navbar coins={userData?.coins || 0} user={user} />
        
        <main className="max-w-4xl mr-auto w-full p-4 md:p-10">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Dashboard 
                  userData={userData} 
                  onSwitchView={setActiveView} 
                />
              </motion.div>
            )}

            {activeView === 'tasks' && (
              <motion.div
                key="tasks"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TasksList 
                  user={user} 
                  onBack={() => setActiveView('dashboard')} 
                />
              </motion.div>
            )}

            {activeView === 'withdraw' && (
              <motion.div
                key="withdraw"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Withdrawal 
                  userData={userData} 
                  onBack={() => setActiveView('dashboard')} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-bg-card border-t border-border-dark md:hidden flex justify-around p-3 z-50">
        <button 
          onClick={() => setActiveView('dashboard')}
          className={`flex flex-col items-center gap-1 ${activeView === 'dashboard' ? 'text-accent-gold' : 'text-neutral-500'}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">Dash</span>
        </button>
        <button 
          onClick={() => setActiveView('tasks')}
          className={`flex flex-col items-center gap-1 ${activeView === 'tasks' ? 'text-accent-gold' : 'text-neutral-500'}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">Earn</span>
        </button>
        <button 
          onClick={() => setActiveView('withdraw')}
          className={`flex flex-col items-center gap-1 ${activeView === 'withdraw' ? 'text-accent-gold' : 'text-neutral-500'}`}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">Bank</span>
        </button>
      </div>
    </div>
  );
}
