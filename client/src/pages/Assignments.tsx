import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineX, HiOutlineClipboardList } from 'react-icons/hi';

const Assignments = () => {
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', due_date: '', max_score: '100' });

  useEffect(() => {
    api.get('/courses').then(({ data }) => { setCourses(data); if (data.length > 0) setSelectedCourse(data[0].id); setLoading(false); });
  }, []);

  useEffect(() => {
    if (selectedCourse) api.get(`/assignments/course/${selectedCourse}`).then(({ data }) => setAssignments(data));
  }, [selectedCourse]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/assignments', { ...form, course_id: selectedCourse, max_score: parseFloat(form.max_score) });
      toast.success('Assignment created!'); setShowModal(false); setForm({ title: '', description: '', due_date: '', max_score: '100' });
      const { data } = await api.get(`/assignments/course/${selectedCourse}`); setAssignments(data);
    } catch { toast.error('Failed to create assignment'); }
  };

  const canCreate = ['admin', 'instructor', 'super_admin'].includes(user?.role || '');

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Assignments</h1><p className="text-dark-500 mt-1">Manage and track assignments</p></div>
        {canCreate && <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> New Assignment</button>}
      </div>
      <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="input-field w-auto">
        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      <div className="space-y-4">
        {assignments.map((a) => (
          <div key={a.id} className="card p-6">
            <div className="flex items-start justify-between">
              <div><h3 className="text-lg font-semibold text-dark-900">{a.title}</h3><p className="text-dark-500 mt-1">{a.description}</p></div>
              <div className="text-right"><p className="text-sm font-medium text-dark-900">{a.max_score} pts</p>{a.due_date && <p className="text-sm text-dark-400">Due: {new Date(a.due_date).toLocaleDateString()}</p>}</div>
            </div>
            {canCreate && <p className="text-xs text-dark-400 mt-2">{a.submission_count || 0} submissions</p>}
          </div>
        ))}
        {assignments.length === 0 && <div className="card p-12 text-center"><HiOutlineClipboardList className="w-12 h-12 text-dark-200 mx-auto mb-3" /><p className="text-dark-400">No assignments for this course</p></div>}
      </div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-dark-900">New Assignment</h2><button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button></div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-24 resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Due Date</label><input type="datetime-local" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Max Score</label><input type="number" value={form.max_score} onChange={(e) => setForm({ ...form, max_score: e.target.value })} className="input-field" /></div>
              </div>
              <button type="submit" className="btn-primary w-full">Create Assignment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
