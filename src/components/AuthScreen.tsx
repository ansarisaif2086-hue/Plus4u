import { motion } from 'motion/react';
import { Coins, Youtube, Instagram, Facebook, ShieldCheck } from 'lucide-react';

interface AuthScreenProps {
  onLogin: () => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  return (
    <div className="min-h-screen bg-bg-deep flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-bg-card p-10 rounded-[2.5rem] border border-border-dark text-center shadow-2xl"
        >
          <div className="mb-8">
            <h1 className="text-4xl font-serif italic text-accent-gold tracking-tighter mb-2">SocialVault</h1>
            <p className="text-[10px] uppercase tracking-[0.3em] opacity-40">Private Earning Network</p>
          </div>
          
          <p className="text-sm opacity-60 mb-10 leading-relaxed max-w-[280px] mx-auto">
            Secure your digital engagement rewards. YouTube, Instagram, and Facebook verified portal.
          </p>
          
          <div className="grid grid-cols-3 gap-6 mb-10 opacity-30">
            <div className="flex flex-col items-center gap-2">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <Instagram className="w-5 h-5" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <Facebook className="w-5 h-5" />
            </div>
          </div>
          
          <button 
            onClick={onLogin}
            className="w-full bg-accent-gold text-black py-4 rounded-xl font-bold uppercase text-[10px] tracking-[0.2em] hover:brightness-110 transition-all active:scale-95 shadow-lg shadow-accent-gold/10"
          >
             Access Vault
          </button>
          
          <div className="mt-10 pt-8 border-t border-border-dark flex items-center justify-center gap-4 text-neutral-600">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold">256-BIT</span>
              <span className="text-[8px] uppercase tracking-tighter">Encryption</span>
            </div>
            <div className="w-[1px] h-4 bg-border-dark"></div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold">INSTANT</span>
              <span className="text-[8px] uppercase tracking-tighter">Settlements</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
