import { useState, useEffect } from 'react';
import api from '../lib/api';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const MyCourses = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/courses/enrolled/me').then(({ data }) => { setCourses(data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-dark-900">My Courses</h1><p className="text-dark-500 mt-1">Courses you are enrolled in</p></div>
      {courses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c) => (
            <div key={c.id} className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center"><HiOutlineAcademicCap className="w-6 h-6 text-primary-400" /></div>
                <div><h3 className="font-semibold text-dark-900">{c.title}</h3><p className="text-sm text-dark-500">{c.instructor_first_name} {c.instructor_last_name}</p></div>
              </div>
              <p className="text-sm text-dark-500 line-clamp-2 mb-4">{c.description}</p>
              <div>
                <div className="flex justify-between text-sm mb-1"><span className="text-dark-500">Progress</span><span className="font-medium text-dark-900">{Math.round(c.progress || 0)}%</span></div>
                <div className="w-full bg-dark-100 rounded-full h-2.5"><div className="bg-primary-300 h-2.5 rounded-full transition-all" style={{ width: `${c.progress || 0}%` }} /></div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${c.enrollment_status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-600'}`}>{c.enrollment_status}</span>
                <span className="text-dark-400">Enrolled {new Date(c.enrolled_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      ) : <div className="card p-12 text-center"><HiOutlineAcademicCap className="w-12 h-12 text-dark-200 mx-auto mb-3" /><p className="text-dark-400">You haven't enrolled in any courses yet</p></div>}
    </div>
  );
};

export default MyCourses;
