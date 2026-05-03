import React, { useEffect, useState } from 'react';
import { db, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, addDoc, serverTimestamp, onSnapshot, orderBy } from 'firebase/firestore';
import { ArrowLeft, Wallet, Info, AlertCircle, Clock, CheckCircle2, XCircle, History as HistoryIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WithdrawalProps {
  userData: any;
  onBack: () => void;
}

interface Request {
  id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  upiId: string;
  createdAt: any;
}

export function Withdrawal({ userData, onBack }: WithdrawalProps) {
  const [upiId, setUpiId] = useState(userData?.upiId || '');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [history, setHistory] = useState<Request[]>([]);

  useEffect(() => {
    if (!userData?.uid) return;
    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', userData.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Request));
      setHistory(data);
    });

    return () => unsub();
  }, [userData?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const coinsToWithdraw = parseInt(amount);
    if (!coinsToWithdraw || coinsToWithdraw < 500) {
      setError("Minimum withdrawal 500 coins hai.");
      return;
    }

    if (coinsToWithdraw > (userData?.coins || 0)) {
      setError("Inadequate balance! Aapke paas itne coins nahi hain.");
      return;
    }

    if (!upiId.includes('@')) {
      setError("Kripya valid UPI ID enter karein.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId: userData.uid,
        amount: coinsToWithdraw,
        status: 'pending',
        upiId: upiId,
        createdAt: serverTimestamp()
      });
      
      setSuccess(true);
      setAmount('');
    } catch (err) {
      console.error(err);
      setError("Request fail ho gayi. Baad me koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  const statusIcons = {
    pending: <Clock className="w-4 h-4 text-orange-500" />,
    approved: <CheckCircle2 className="w-4 h-4 text-green-500" />,
    rejected: <XCircle className="w-4 h-4 text-red-500" />,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-500 hover:text-accent-gold transition-colors text-xs font-bold uppercase tracking-widest">
          <ArrowLeft className="w-3 h-3" />
          Back
        </button>
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Fast Payout Terminal</span>
      </div>

      <div className="bg-bg-card p-8 rounded-3xl border border-border-dark shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-bg-deep border border-border-dark text-accent-gold rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-serif italic text-white leading-tight">Withdraw to Account</h3>
            <p className="text-[10px] uppercase tracking-widest opacity-40 italic mt-1">100 Coins = ₹1.00 INR</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-1 ml-1">Destination ID (UPI)</label>
            <input 
              type="text" 
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="id@bank"
              className="w-full bg-bg-deep border border-border-dark rounded px-4 py-3 focus:outline-none focus:border-accent-gold transition-all text-sm font-medium placeholder:opacity-20 text-white"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-1 ml-1">Volume (Coins)</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Min. 500"
              className="w-full bg-bg-deep border border-border-dark rounded px-4 py-3 focus:outline-none focus:border-accent-gold transition-all font-serif text-2xl text-accent-gold placeholder:opacity-20"
              disabled={loading}
            />
          </div>

          <div className="bg-bg-deep/50 border border-border-dark p-4 rounded flex items-start gap-3">
            <Info className="w-4 h-4 text-accent-gold mt-0.5 shrink-0" />
            <p className="text-[10px] opacity-50 leading-relaxed uppercase tracking-tighter">
              Settlements are processed within 24-48 hours via secure encrypted gateway. Ensure destination ID is correct before committing.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-950/20 border border-red-900/50 p-4 rounded">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{error}</span>
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-accent-gold text-black py-4 rounded font-bold uppercase text-xs tracking-[0.2em] hover:brightness-110 shadow-lg shadow-accent-gold/5 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Authorize Withdrawal'}
          </button>
        </form>

        <AnimatePresence>
          {success && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-6 bg-green-950/20 border border-green-900/30 rounded-xl text-center"
            >
              <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <h4 className="font-serif italic text-lg text-green-100">Transaction Initialized</h4>
              <p className="text-[10px] uppercase tracking-widest text-green-500/60 mt-1">Status: Pending Verification</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 px-1 border-b border-border-dark pb-2 flex items-center gap-2">
          <HistoryIcon className="w-3 h-3" />
          Settlement Ledger
        </h3>
        
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="py-12 text-center opacity-30 font-serif italic border border-dashed border-border-dark rounded-3xl">
              No previous transactions detected.
            </div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="bg-bg-card p-5 rounded border border-border-dark flex items-center justify-between">
                <div>
                  <p className="font-serif italic text-lg text-accent-gold">{item.amount} <span className="text-[10px] text-white opacity-40 not-italic">coins</span></p>
                  <p className="text-[10px] opacity-40 uppercase tracking-tighter mt-0.5">{item.createdAt?.toDate().toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest">{item.status}</span>
                    <div className="opacity-80">{statusIcons[item.status]}</div>
                  </div>
                  <span className="text-[10px] opacity-30 font-mono tracking-tighter">{item.upiId}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
