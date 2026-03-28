import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { HiOutlineAcademicCap, HiOutlineSearch } from 'react-icons/hi';

const Grades = () => {
  const { user } = useAuthStore();
  const [grades, setGrades] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const isAdmin = ['admin', 'super_admin', 'instructor'].includes(user?.role || '');

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isAdmin) {
          const [gradesRes, coursesRes] = await Promise.all([
            api.get('/grades/all'),
            api.get('/courses'),
          ]);
          setGrades(gradesRes.data);
          setCourses(coursesRes.data);
        } else {
          const { data } = await api.get('/grades/student/me');
          setGrades(data);
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchData();
  }, [isAdmin]);

  const filteredGrades = grades.filter((g) => {
    const matchesCourse = !selectedCourse || g.course_id === selectedCourse;
    const matchesSearch = !search || `${g.first_name || ''} ${g.last_name || ''} ${g.email || ''}`.toLowerCase().includes(search.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  // Compute summary stats for admin
  const avgGrade = filteredGrades.length > 0
    ? (filteredGrades.reduce((sum, g) => sum + parseFloat(g.grade_value), 0) / filteredGrades.length).toFixed(1)
    : '0';
  const gradeDistribution = { A: 0, B: 0, C: 0, other: 0 };
  filteredGrades.forEach((g) => {
    const letter = (g.grade_letter || '')[0];
    if (letter === 'A') gradeDistribution.A++;
    else if (letter === 'B') gradeDistribution.B++;
    else if (letter === 'C') gradeDistribution.C++;
    else gradeDistribution.other++;
  });

  const letterColor = (letter: string) => {
    const l = (letter || '')[0];
    if (l === 'A') return 'bg-green-100 text-green-700';
    if (l === 'B') return 'bg-blue-100 text-blue-700';
    if (l === 'C') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark-900">Grades</h1>
        <p className="text-dark-500 mt-1">
          {isAdmin ? 'View and manage student grades across all courses' : 'View your course grades and performance'}
        </p>
      </div>

      {/* Admin: Summary cards */}
      {isAdmin && filteredGrades.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="card p-5 text-center">
            <p className="text-2xl font-bold text-dark-900">{filteredGrades.length}</p>
            <p className="text-dark-500 text-sm">Total Grades</p>
          </div>
          <div className="card p-5 text-center">
            <p className="text-2xl font-bold text-dark-900">{avgGrade}%</p>
            <p className="text-dark-500 text-sm">Average Grade</p>
          </div>
          <div className="card p-5 text-center">
            <p className="text-2xl font-bold text-green-600">{gradeDistribution.A}</p>
            <p className="text-dark-500 text-sm">A Grades</p>
          </div>
          <div className="card p-5 text-center">
            <p className="text-2xl font-bold text-blue-600">{gradeDistribution.B}</p>
            <p className="text-dark-500 text-sm">B Grades</p>
          </div>
          <div className="card p-5 text-center">
            <p className="text-2xl font-bold text-yellow-600">{gradeDistribution.C + gradeDistribution.other}</p>
            <p className="text-dark-500 text-sm">C & Below</p>
          </div>
        </div>
      )}

      {/* Admin: Filters */}
      {isAdmin && (
        <div className="flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-12" placeholder="Search students..." />
          </div>
          <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="input-field w-auto">
            <option value="">All Courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
      )}

      {/* Grades Table */}
      {filteredGrades.length > 0 ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-50">
                <tr>
                  {isAdmin && <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Student</th>}
                  <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Course</th>
                  {isAdmin && <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Category</th>}
                  <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Grade</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Letter</th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Comments</th>
                </tr>
              </thead>
              <tbody>
                {filteredGrades.map((g) => (
                  <tr key={g.id} className="border-t border-dark-50 hover:bg-dark-50/50">
                    {isAdmin && (
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-500 font-semibold text-xs">{g.first_name?.[0]}{g.last_name?.[0]}</span>
                          </div>
                          <div>
                            <p className="font-medium text-dark-900 text-sm">{g.first_name} {g.last_name}</p>
                            <p className="text-xs text-dark-400">{g.email}</p>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="py-4 px-6 font-medium text-sm">{g.course_title}</td>
                    {isAdmin && <td className="py-4 px-6 text-sm text-dark-500">{g.course_category || '-'}</td>}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-dark-900">{parseFloat(g.grade_value).toFixed(1)}%</span>
                        <div className="w-16 bg-dark-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${parseFloat(g.grade_value) >= 90 ? 'bg-green-500' : parseFloat(g.grade_value) >= 80 ? 'bg-blue-500' : parseFloat(g.grade_value) >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${g.grade_value}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-lg text-sm font-bold ${letterColor(g.grade_letter)}`}>
                        {g.grade_letter}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-dark-500 text-sm max-w-xs truncate">{g.comments || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center">
          <HiOutlineAcademicCap className="w-12 h-12 text-dark-200 mx-auto mb-3" />
          <p className="text-dark-400">No grades available yet</p>
        </div>
      )}
    </div>
  );
};

export default Grades;
