import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineX, HiOutlineSpeakerphone } from 'react-icons/hi';

const Announcements = () => {
  const { user } = useAuthStore();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', is_pinned: false });

  const fetchAnnouncements = async () => {
    try { const { data } = await api.get('/announcements'); setAnnouncements(data); }
    catch { toast.error('Failed to load announcements'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/announcements', form); toast.success('Announcement posted!'); setShowModal(false); setForm({ title: '', content: '', is_pinned: false }); fetchAnnouncements(); }
    catch { toast.error('Failed to post announcement'); }
  };

  const handleDelete = async (id: string) => {
    try { await api.delete(`/announcements/${id}`); toast.success('Announcement deleted'); fetchAnnouncements(); }
    catch { toast.error('Failed to delete announcement'); }
  };

  const canPost = ['admin', 'instructor', 'super_admin'].includes(user?.role || '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Announcements</h1><p className="text-dark-500 mt-1">Stay updated with the latest news</p></div>
        {canPost && <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> New Announcement</button>}
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div> : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a.id} className={`card p-6 ${a.is_pinned ? 'border-primary-200 bg-primary-50/20' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {a.is_pinned && <span className="px-2 py-0.5 bg-primary-100 text-primary-600 text-xs rounded-md font-medium">Pinned</span>}
                  <h3 className="text-lg font-semibold text-dark-900">{a.title}</h3>
                </div>
                {canPost && <button onClick={() => handleDelete(a.id)} className="text-dark-400 hover:text-red-500"><HiOutlineX className="w-5 h-5" /></button>}
              </div>
              <p className="text-dark-600 mt-3 whitespace-pre-wrap">{a.content}</p>
              <div className="flex items-center gap-2 mt-4 text-sm text-dark-400">
                <span>{a.author_first_name} {a.author_last_name}</span><span>&middot;</span><span>{new Date(a.created_at).toLocaleDateString()}</span>
                {a.course_title && <><span>&middot;</span><span>{a.course_title}</span></>}
              </div>
            </div>
          ))}
          {announcements.length === 0 && <div className="card p-12 text-center"><HiOutlineSpeakerphone className="w-12 h-12 text-dark-200 mx-auto mb-3" /><p className="text-dark-400">No announcements yet</p></div>}
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-dark-900">New Announcement</h2><button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button></div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Content</label><textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field h-32 resize-none" required /></div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_pinned} onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })} className="w-4 h-4 rounded border-dark-300 text-primary-400 focus:ring-primary-300" />
                <span className="text-sm text-dark-700">Pin this announcement</span>
              </label>
              <button type="submit" className="btn-primary w-full">Post Announcement</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
