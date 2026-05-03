import { View } from '../App';
import { ArrowRight, Coins, Wallet, History, Gift, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  userData: any;
  onSwitchView: (view: View) => void;
}

export function Dashboard({ userData, onSwitchView }: DashboardProps) {
  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xs uppercase tracking-[0.3em] opacity-40 mb-2">Portfolio Overview</h2>
          <h3 className="text-4xl font-serif italic">Platform Earning Hub</h3>
        </div>
        <div className="hidden md:block">
          <p className="text-xs opacity-40">Verified Creator Network</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-bg-card border border-border-dark p-8 rounded-2xl flex flex-col justify-between aspect-video md:aspect-auto h-64">
           <div>
             <span className="text-[10px] uppercase tracking-widest opacity-40">Lifetime Earnings</span>
             <p className="text-3xl font-serif italic text-accent-gold mt-1">{userData?.totalEarned || 0} Coins</p>
           </div>
           <div className="flex items-center gap-2 text-green-500/80 text-xs">
             <CheckCircle2 className="w-4 h-4" />
             <span>Vault Security Active</span>
           </div>
        </div>

        <button 
          onClick={() => onSwitchView('tasks')}
          className="bg-accent-gold p-8 rounded-2xl flex flex-col justify-between h-64 text-black group hover:scale-[1.02] transition-transform text-left"
        >
          <div className="flex justify-between items-start">
            <Gift className="w-8 h-8" />
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </div>
          <div>
            <h4 className="text-2xl font-serif italic mb-1">New Contracts</h4>
            <p className="text-xs font-medium opacity-70">Browse engagement tasks from global partners</p>
          </div>
        </button>
      </div>

      <div className="bg-bg-card border border-border-dark p-8 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h4 className="text-xl font-serif italic mb-2 tracking-tight">Recent Activity</h4>
            <p className="text-xs opacity-40">System health and latest rewards processed</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-center px-4 border-r border-border-dark">
                <p className="text-[10px] uppercase opacity-40">Daily Streak</p>
                <p className="font-serif text-lg text-accent-gold">05 Days</p>
             </div>
             <div className="text-center px-4">
                <p className="text-[10px] uppercase opacity-40">Success Rate</p>
                <p className="font-serif text-lg text-accent-gold">100%</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
