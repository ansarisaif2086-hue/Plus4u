import { useEffect, useState } from 'react';
import { db, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, increment, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Youtube, Instagram, Facebook, ArrowLeft, ExternalLink, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface Task {
  id: string;
  title: string;
  description: string;
  platform: 'youtube' | 'instagram' | 'facebook';
  url: string;
  reward: number;
  isActive: boolean;
}

interface TasksListProps {
  user: User;
  onBack: () => void;
}

export function TasksList({ user, onBack }: TasksListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(new Set());
  const [userData, setUserData] = useState<any>(null);
  const [dailyLimit, setDailyLimit] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch available tasks
    const tasksRef = collection(db, 'tasks');
    const q = query(tasksRef, where('isActive', '==', true));
    
    const unsubTasks = onSnapshot(q, (snapshot) => {
      const taskData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      setTasks(taskData);
      if (taskData.length === 0) seedTasks();
    });

    // 2. Fetch user completions and stats
    const userRef = doc(db, 'users', user.uid);
    const unsubUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) setUserData(doc.data());
    });

    const completionsRef = collection(db, 'users', user.uid, 'completedTasks');
    const unsubCompletions = onSnapshot(completionsRef, (snapshot) => {
      const completedIds = new Set(snapshot.docs.map(doc => doc.id));
      setCompletedTaskIds(completedIds);
    });

    // 3. Fetch config
    const configRef = doc(db, 'configs', 'global');
    const unsubConfig = onSnapshot(configRef, (doc) => {
      if (doc.exists()) {
        setDailyLimit(doc.data().dailyTaskLimit);
      } else {
        // Seed config if missing
        setDoc(configRef, { dailyTaskLimit: 10 }).catch(console.error);
      }
      setLoading(false);
    });

    return () => {
      unsubTasks();
      unsubUser();
      unsubCompletions();
      unsubConfig();
    };
  }, [user]);

  const seedTasks = async () => {
    const initialTasks: Partial<Task>[] = [
      { id: 'yt_1', title: 'Subscribe to Tech Channel', platform: 'youtube', url: 'https://youtube.com', reward: 150, isActive: true },
      { id: 'yt_2', title: 'Like latest Gaming Video', platform: 'youtube', url: 'https://youtube.com', reward: 80, isActive: true },
      { id: 'ig_1', title: 'Follow Lifestyle Influencer', platform: 'instagram', url: 'https://instagram.com', reward: 100, isActive: true },
      { id: 'fb_1', title: 'Join Shopping Group', platform: 'facebook', url: 'https://facebook.com', reward: 200, isActive: true },
      { id: 'yt_3', title: 'Watch Crypto Analysis', platform: 'youtube', url: 'https://youtube.com', reward: 250, isActive: true },
    ];

    for (const t of initialTasks) {
      await setDoc(doc(db, 'tasks', t.id!), t, { merge: true });
    }
  };

  const handleCompleteTask = async (task: Task) => {
    if (completedTaskIds.has(task.id)) return;

    const today = new Date().toISOString().split('T')[0];
    const currentDailyCount = userData?.lastTaskDate === today ? (userData?.dailyTaskCount || 0) : 0;

    if (currentDailyCount >= dailyLimit) {
      alert("Daily limit reached! Aaj ke liye itna hi. Kal phir koshish karein.");
      return;
    }

    // Simulate link opening
    window.open(task.url, '_blank');

    try {
      const userRef = doc(db, 'users', user.uid);
      const completionRef = doc(db, 'users', user.uid, 'completedTasks', task.id);

      // We use a batch/multiple writes to ensure consistency (Simplified here)
      await setDoc(completionRef, {
        taskId: task.id,
        reward: task.reward,
        platform: task.platform,
        completedAt: serverTimestamp()
      });

      await updateDoc(userRef, {
        coins: increment(task.reward),
        totalEarned: increment(task.reward),
        dailyTaskCount: currentDailyCount + 1,
        lastTaskDate: today
      });

    } catch (err) {
      console.error("Task completion failed:", err);
      alert("Error: Limit reached or failed to update.");
    }
  };

  const platformIcons = {
    youtube: <Youtube className="w-5 h-5 text-red-600" />,
    instagram: <Instagram className="w-5 h-5 text-pink-600" />,
    facebook: <Facebook className="w-5 h-5 text-blue-600" />,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-500 hover:text-accent-gold transition-colors text-xs font-bold uppercase tracking-widest">
          <ArrowLeft className="w-3 h-3" />
          Back
        </button>
        <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Verified Pool</span>
      </div>

      {/* Daily Limit Progress */}
      <div className="bg-bg-card border border-border-dark p-6 rounded-2xl relative overflow-hidden">
        <div className="flex justify-between items-end mb-4 relative z-10">
          <div>
            <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Daily Capacity</p>
            <h4 className="text-xl font-serif italic text-accent-gold">
              {userData?.lastTaskDate === new Date().toISOString().split('T')[0] ? (userData?.dailyTaskCount || 0) : 0} / {dailyLimit}
            </h4>
          </div>
          <p className="text-[10px] uppercase tracking-widest opacity-40">Contracts Signed</p>
        </div>
        <div className="h-1 bg-border-dark w-full rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, ((userData?.lastTaskDate === new Date().toISOString().split('T')[0] ? userData?.dailyTaskCount : 0) / dailyLimit) * 100)}%` }}
            className="h-full bg-accent-gold"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="py-10 text-center opacity-40 font-serif italic">Accessing contract ledger...</div>
        ) : tasks.length === 0 ? (
          <div className="py-10 text-center opacity-40">No contracts available.</div>
        ) : (
          tasks.map((task) => {
            const isCompleted = completedTaskIds.has(task.id);
            return (
              <motion.div 
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-bg-card p-6 rounded-xl border ${isCompleted ? 'border-border-dark opacity-30' : 'border-border-dark'} flex items-center gap-6`}
              >
                <div className="w-10 h-10 border border-border-dark rounded flex items-center justify-center opacity-80">
                  {platformIcons[task.platform]}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif italic text-lg truncate mb-1">{task.title}</h4>
                  <p className="text-[10px] uppercase tracking-widest text-accent-gold font-bold">Reward: {task.reward} Coins</p>
                </div>

                {isCompleted ? (
                  <div className="flex items-center gap-2 text-accent-gold/40 font-bold text-[10px] uppercase tracking-widest">
                    Settled
                  </div>
                ) : (
                  <button 
                    onClick={() => handleCompleteTask(task)}
                    className="border border-accent-gold text-accent-gold px-6 py-2 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-accent-gold hover:text-black transition-all"
                  >
                    Engage
                  </button>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
