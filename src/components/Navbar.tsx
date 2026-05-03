import { User, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Coins, LogOut, Wallet } from 'lucide-react';

interface NavbarProps {
  coins: number;
  user: User;
}

export function Navbar({ coins, user }: NavbarProps) {
  return (
    <nav className="border-b border-border-dark py-6 px-4 md:px-10 bg-bg-deep/50 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-4xl mr-auto flex items-center justify-between">
        <div className="md:hidden">
          <h1 className="text-xl font-serif italic text-accent-gold tracking-tighter">SV</h1>
        </div>
        
        <div className="ml-auto flex items-center space-x-8">
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-40 leading-none">Vault Balance</p>
            <p className="text-xl font-serif italic text-accent-gold">{coins} <span className="text-xs opacity-40">🪙</span></p>
          </div>
          <div className="h-8 w-[1px] bg-border-dark"></div>
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase opacity-40 leading-none">Est. Value</p>
            <p className="text-xl font-serif italic text-accent-gold">₹{(coins / 100).toFixed(2)}</p>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="p-2 text-neutral-600 hover:text-accent-gold transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
