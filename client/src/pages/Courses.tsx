import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineAcademicCap, HiOutlineUsers, HiOutlineClock, HiOutlineX } from 'react-icons/hi';

const Courses = () => {
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: '', duration_hours: '', max_enrollment: '', price: '' });

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses', { params: { search: search || undefined } });
      setCourses(data);
    } catch { toast.error('Failed to load courses'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/courses', { ...form, duration_hours: parseInt(form.duration_hours) || 0, max_enrollment: parseInt(form.max_enrollment) || 100, price: parseFloat(form.price) || 0 });
      toast.success('Course created!');
      setShowModal(false);
      setForm({ title: '', description: '', category: '', duration_hours: '', max_enrollment: '', price: '' });
      fetchCourses();
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed to create course'); }
  };

  const handleEnroll = async (courseId: string) => {
    try { await api.post(`/courses/${courseId}/enroll`); toast.success('Enrolled successfully!'); fetchCourses(); }
    catch (error: any) { toast.error(error.response?.data?.error || 'Failed to enroll'); }
  };

  const handlePublish = async (courseId: string, isPublished: boolean) => {
    try { await api.put(`/courses/${courseId}`, { is_published: !isPublished }); toast.success(isPublished ? 'Course unpublished' : 'Course published!'); fetchCourses(); }
    catch { toast.error('Failed to update course'); }
  };

  const canCreate = ['admin', 'instructor', 'super_admin'].includes(user?.role || '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Courses</h1><p className="text-dark-500 mt-1">Browse and manage courses</p></div>
        {canCreate && <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> New Course</button>}
      </div>
      <div className="relative">
        <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-12" placeholder="Search courses..." />
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="card overflow-hidden group">
              <div className="h-48 bg-gradient-to-br from-dark-900 to-primary-400/50 relative">
                {course.thumbnail_url ? <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" /> :
                  <div className="w-full h-full flex items-center justify-center"><HiOutlineAcademicCap className="w-16 h-16 text-white/30" /></div>}
                {!course.is_published && canCreate && <span className="absolute top-3 right-3 px-2 py-1 bg-yellow-500 text-white text-xs rounded-lg font-medium">Draft</span>}
              </div>
              <div className="p-6">
                {course.category && <span className="px-2 py-0.5 bg-primary-50 text-primary-500 text-xs rounded-md font-medium mb-2 inline-block">{course.category}</span>}
                <h3 className="text-lg font-bold text-dark-900 mb-2">{course.title}</h3>
                <p className="text-dark-500 text-sm line-clamp-2 mb-4">{course.description}</p>
                <div className="flex items-center gap-4 text-sm text-dark-400 mb-4">
                  <span className="flex items-center gap-1"><HiOutlineUsers className="w-4 h-4" />{course.enrollment_count || 0}</span>
                  <span className="flex items-center gap-1"><HiOutlineClock className="w-4 h-4" />{course.duration_hours}h</span>
                  {course.instructor_first_name && <span>{course.instructor_first_name} {course.instructor_last_name}</span>}
                </div>
                <div className="flex gap-2">
                  <Link to={`/courses/${course.id}`} className="btn-secondary text-sm flex-1 text-center">View</Link>
                  {user?.role === 'student' && <button onClick={() => handleEnroll(course.id)} className="btn-primary text-sm flex-1">Enroll</button>}
                  {canCreate && (
                    <button onClick={() => handlePublish(course.id, course.is_published)} className="btn-outline text-sm">{course.is_published ? 'Unpublish' : 'Publish'}</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {courses.length === 0 && <div className="col-span-3 text-center py-12 text-dark-400">No courses found. {canCreate && 'Create your first course!'}</div>}
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-dark-900">New Course</h2>
              <button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-24 resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Category</label><input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" placeholder="e.g., Computer Science" /></div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Duration (hours)</label><input type="number" value={form.duration_hours} onChange={(e) => setForm({ ...form, duration_hours: e.target.value })} className="input-field" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Max Enrollment</label><input type="number" value={form.max_enrollment} onChange={(e) => setForm({ ...form, max_enrollment: e.target.value })} className="input-field" /></div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Price ($)</label><input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" /></div>
              </div>
              <button type="submit" className="btn-primary w-full">Create Course</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
