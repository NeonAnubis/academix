import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { motion } from 'framer-motion';
import { HiOutlineLightningBolt, HiOutlineFire, HiOutlineStar, HiOutlineAcademicCap, HiOutlineTrendingUp } from 'react-icons/hi';

const badgeIcons: Record<string, string> = {
  star: '⭐', zap: '⚡', book: '📚', trophy: '🏆', award: '🏅', target: '🎯',
  flame: '🔥', heart: '❤️', compass: '🧭', 'check-circle': '✅',
};

const Leaderboard = () => {
  const { user } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [tab, setTab] = useState<'leaderboard' | 'badges'>('leaderboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/gamification/leaderboard'),
      api.get('/gamification/badges'),
      api.get('/gamification/stats'),
      api.post('/gamification/streak').catch(() => {}),
    ]).then(([lb, bg, st]) => {
      setLeaderboard(lb.data);
      setBadges(bg.data);
      setStats(st.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  const xpLevel = Math.floor((stats?.xp || 0) / 100) + 1;
  const xpProgress = ((stats?.xp || 0) % 100);

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-dark-900">Leaderboard & Achievements</h1><p className="text-dark-500 mt-1">Track your progress and compete with peers</p></div>

      {/* Stats Banner */}
      {stats && (
        <div className="card p-6 bg-gradient-to-r from-dark-900 to-dark-800 border-none">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-primary-300/20 border-2 border-primary-300/50 flex items-center justify-center mx-auto mb-2">
                <span className="text-primary-300 font-bold text-lg">L{xpLevel}</span>
              </div>
              <p className="text-white font-bold">{stats.xp} XP</p>
              <div className="w-full bg-dark-700 rounded-full h-1.5 mt-1"><div className="bg-primary-300 h-1.5 rounded-full" style={{ width: `${xpProgress}%` }} /></div>
              <p className="text-dark-400 text-xs mt-1">Level {xpLevel}</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-2"><HiOutlineFire className="w-7 h-7 text-orange-400" /></div>
              <p className="text-white font-bold">{stats.streak_days} days</p>
              <p className="text-dark-400 text-xs">Streak</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-2"><HiOutlineAcademicCap className="w-7 h-7 text-green-400" /></div>
              <p className="text-white font-bold">{stats.courses_completed}</p>
              <p className="text-dark-400 text-xs">Courses Done</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-2"><HiOutlineStar className="w-7 h-7 text-blue-400" /></div>
              <p className="text-white font-bold">{stats.badge_count}</p>
              <p className="text-dark-400 text-xs">Badges</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-2"><HiOutlineTrendingUp className="w-7 h-7 text-purple-400" /></div>
              <p className="text-white font-bold">#{stats.rank}</p>
              <p className="text-dark-400 text-xs">Rank</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('leaderboard')} className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${tab === 'leaderboard' ? 'bg-dark-900 text-white' : 'bg-dark-100 text-dark-600 hover:bg-dark-200'}`}>Leaderboard</button>
        <button onClick={() => setTab('badges')} className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${tab === 'badges' ? 'bg-dark-900 text-white' : 'bg-dark-100 text-dark-600 hover:bg-dark-200'}`}>Badges</button>
      </div>

      {tab === 'leaderboard' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-50"><tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500 w-16">Rank</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Student</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">XP</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Streak</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Courses</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Avg Grade</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Badges</th>
              </tr></thead>
              <tbody>
                {leaderboard.map((s, i) => (
                  <motion.tr key={s.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`border-t border-dark-50 ${s.id === user?.id ? 'bg-primary-50/50' : 'hover:bg-dark-50/50'}`}>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                        i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-dark-100 text-dark-500'
                      }`}>{i + 1}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-500 font-semibold text-sm">{s.first_name[0]}{s.last_name[0]}</span>
                        </div>
                        <div>
                          <span className="font-medium text-dark-900">{s.first_name} {s.last_name}</span>
                          {s.id === user?.id && <span className="ml-2 text-xs text-primary-400 font-medium">(You)</span>}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6"><span className="font-bold text-dark-900 flex items-center gap-1"><HiOutlineLightningBolt className="w-4 h-4 text-yellow-500" />{s.xp}</span></td>
                    <td className="py-4 px-6"><span className="flex items-center gap-1 text-sm">{s.streak_days > 0 && <HiOutlineFire className="w-4 h-4 text-orange-500" />}{s.streak_days}d</span></td>
                    <td className="py-4 px-6 text-sm">{s.courses_completed}</td>
                    <td className="py-4 px-6 text-sm font-medium">{s.avg_grade ? `${parseFloat(s.avg_grade).toFixed(1)}%` : '-'}</td>
                    <td className="py-4 px-6 text-sm">{s.badge_count}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'badges' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {badges.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
              className={`card p-6 text-center ${b.earned ? '' : 'opacity-40 grayscale'}`}>
              <div className="text-4xl mb-3">{badgeIcons[b.icon] || '🎖️'}</div>
              <h4 className="font-bold text-dark-900">{b.name}</h4>
              <p className="text-xs text-dark-500 mt-1">{b.description}</p>
              <div className="mt-3 flex items-center justify-center gap-1">
                <HiOutlineLightningBolt className="w-3.5 h-3.5 text-yellow-500" />
                <span className="text-xs font-medium text-dark-600">+{b.xp_reward} XP</span>
              </div>
              {b.earned && <p className="text-xs text-green-600 font-medium mt-2">Earned {new Date(b.earned_at).toLocaleDateString()}</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
