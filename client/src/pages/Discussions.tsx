import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlinePlus, HiOutlineX, HiOutlineChat, HiOutlineHeart, HiOutlineReply, HiOutlineChevronDown } from 'react-icons/hi';

const Discussions = () => {
  useAuthStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', content: '' });
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    api.get('/courses').then(({ data }) => { setCourses(data); if (data.length > 0) setSelectedCourse(data[0].id); setLoading(false); });
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      api.get(`/discussions/course/${selectedCourse}`).then(({ data }) => setDiscussions(data));
    }
  }, [selectedCourse]);

  const loadReplies = async (discussionId: string) => {
    if (expandedId === discussionId) { setExpandedId(null); return; }
    const { data } = await api.get(`/discussions/${discussionId}/replies`);
    setReplies(prev => ({ ...prev, [discussionId]: data }));
    setExpandedId(discussionId);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/discussions', { course_id: selectedCourse, ...form });
      toast.success('Discussion posted! +5 XP');
      setShowModal(false); setForm({ title: '', content: '' });
      const { data } = await api.get(`/discussions/course/${selectedCourse}`);
      setDiscussions(data);
    } catch { toast.error('Failed to post'); }
  };

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim()) return;
    try {
      await api.post('/discussions', { course_id: selectedCourse, parent_id: parentId, content: replyContent });
      toast.success('Reply posted!');
      setReplyContent(''); setReplyTo(null);
      const { data } = await api.get(`/discussions/${parentId}/replies`);
      setReplies(prev => ({ ...prev, [parentId]: data }));
      const dRes = await api.get(`/discussions/course/${selectedCourse}`);
      setDiscussions(dRes.data);
    } catch { toast.error('Failed to reply'); }
  };

  const handleLike = async (id: string) => {
    try {
      const { data } = await api.post(`/discussions/${id}/like`);
      setDiscussions(prev => prev.map(d => d.id === id ? { ...d, likes: d.likes + (data.liked ? 1 : -1), user_liked: data.liked } : d));
    } catch { toast.error('Failed to like'); }
  };

  const timeAgo = (date: string) => {
    const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Discussions</h1><p className="text-dark-500 mt-1">Connect, share, and learn together</p></div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> New Discussion</button>
      </div>

      <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="input-field w-auto">
        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>

      <div className="space-y-4">
        {discussions.map((d) => (
          <motion.div key={d.id} layout className="card overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-500 font-semibold text-sm">{d.first_name[0]}{d.last_name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-dark-900">{d.first_name} {d.last_name}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${d.author_role === 'instructor' ? 'bg-primary-100 text-primary-600' : d.author_role === 'admin' ? 'bg-dark-900 text-white' : 'bg-dark-100 text-dark-600'}`}>{d.author_role}</span>
                    <span className="text-xs text-dark-400">{timeAgo(d.created_at)}</span>
                    {d.is_pinned && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">Pinned</span>}
                  </div>
                  {d.title && <h3 className="text-lg font-semibold text-dark-900 mt-1">{d.title}</h3>}
                  <p className="text-dark-600 mt-2 whitespace-pre-wrap">{d.content}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <button onClick={() => handleLike(d.id)} className={`flex items-center gap-1 text-sm transition-colors ${d.user_liked ? 'text-red-500' : 'text-dark-400 hover:text-red-500'}`}>
                      <HiOutlineHeart className={`w-4 h-4 ${d.user_liked ? 'fill-current' : ''}`} /> {d.likes}
                    </button>
                    <button onClick={() => loadReplies(d.id)} className="flex items-center gap-1 text-sm text-dark-400 hover:text-primary-400">
                      <HiOutlineChat className="w-4 h-4" /> {d.reply_count} replies
                      <HiOutlineChevronDown className={`w-3 h-3 transition-transform ${expandedId === d.id ? 'rotate-180' : ''}`} />
                    </button>
                    <button onClick={() => { setReplyTo(replyTo === d.id ? null : d.id); setExpandedId(d.id); loadReplies(d.id); }} className="flex items-center gap-1 text-sm text-dark-400 hover:text-primary-400">
                      <HiOutlineReply className="w-4 h-4" /> Reply
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expandedId === d.id && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="px-6 pb-6 space-y-3 border-t border-dark-100 pt-4 ml-14">
                    {(replies[d.id] || []).map((r: any) => (
                      <div key={r.id} className="flex gap-3 p-3 rounded-xl bg-dark-50">
                        <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-400 font-semibold text-xs">{r.first_name[0]}{r.last_name[0]}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-dark-900 text-sm">{r.first_name} {r.last_name}</span>
                            <span className="text-xs text-dark-400">{timeAgo(r.created_at)}</span>
                          </div>
                          <p className="text-dark-600 text-sm mt-1">{r.content}</p>
                        </div>
                      </div>
                    ))}
                    {replyTo === d.id && (
                      <div className="flex gap-2 mt-2">
                        <input type="text" value={replyContent} onChange={(e) => setReplyContent(e.target.value)}
                          className="input-field flex-1 text-sm py-2" placeholder="Write a reply..." onKeyDown={(e) => e.key === 'Enter' && handleReply(d.id)} />
                        <button onClick={() => handleReply(d.id)} className="btn-primary text-sm px-4 py-2">Reply</button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {discussions.length === 0 && (
          <div className="card p-12 text-center"><HiOutlineChat className="w-12 h-12 text-dark-200 mx-auto mb-3" /><p className="text-dark-400">No discussions yet. Start one!</p></div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-dark-900">New Discussion</h2><button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button></div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Content</label><textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field h-32 resize-none" required /></div>
              <button type="submit" className="btn-primary w-full">Post Discussion</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Discussions;
