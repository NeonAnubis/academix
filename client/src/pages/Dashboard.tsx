import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { HiOutlineUsers, HiOutlineAcademicCap, HiOutlineChartBar, HiOutlineTrendingUp, HiOutlineClipboardCheck } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard = () => {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const endpoint = user?.role === 'admin' || user?.role === 'super_admin'
          ? '/dashboard/admin'
          : user?.role === 'instructor'
          ? '/dashboard/instructor'
          : '/dashboard/student';
        const { data } = await api.get(endpoint);
        setData(data);
      } catch (error) {
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user?.role]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.role === 'admin' || user?.role === 'super_admin') {
    const stats = data?.stats || {};
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-dark-900">Dashboard</h1>
          <p className="text-dark-500 mt-1">Welcome back, {user?.first_name}. Here's an overview of your institution.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Students', value: stats.total_students || 0, icon: HiOutlineUsers, color: 'bg-primary-50 text-primary-400' },
            { label: 'Total Instructors', value: stats.total_instructors || 0, icon: HiOutlineAcademicCap, color: 'bg-blue-50 text-blue-500' },
            { label: 'Active Courses', value: stats.total_courses || 0, icon: HiOutlineChartBar, color: 'bg-gray-50 text-gray-600' },
            { label: 'Total Enrollments', value: stats.total_enrollments || 0, icon: HiOutlineTrendingUp, color: 'bg-sky-50 text-sky-500' },
          ].map((stat) => (
            <div key={stat.label} className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-2xl font-bold text-dark-900">{stat.value}</p>
              <p className="text-dark-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-dark-900 mb-6">Course Enrollments</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data?.course_stats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="title" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="enrollments" fill="#38BDF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-dark-900 mb-6">Enrollment Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data?.enrollment_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} tickFormatter={(v: string) => new Date(v).toLocaleDateString('en', { month: 'short' })} />
                <YAxis />
                <Tooltip labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { month: 'long', year: 'numeric' })} />
                <Line type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={3} dot={{ fill: '#0EA5E9' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">Recent Enrollments</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-100">
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Course</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Progress</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-dark-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recent_enrollments || []).map((e: any) => (
                  <tr key={e.id} className="border-b border-dark-50 hover:bg-dark-50">
                    <td className="py-3 px-4 text-sm">{e.first_name} {e.last_name}</td>
                    <td className="py-3 px-4 text-sm">{e.course_title}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-dark-100 rounded-full h-2">
                          <div className="bg-primary-300 h-2 rounded-full" style={{ width: `${e.progress || 0}%` }} />
                        </div>
                        <span className="text-xs text-dark-500">{Math.round(e.progress || 0)}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-dark-500">{new Date(e.enrolled_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {(!data?.recent_enrollments || data.recent_enrollments.length === 0) && (
                  <tr><td colSpan={4} className="py-8 text-center text-dark-400">No enrollments yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role === 'instructor') {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-dark-900">Instructor Dashboard</h1>
          <p className="text-dark-500 mt-1">Welcome back, {user?.first_name}. Manage your courses and students.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6">
            <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4"><HiOutlineAcademicCap className="w-6 h-6 text-primary-400" /></div>
            <p className="text-2xl font-bold text-dark-900">{data?.courses?.length || 0}</p>
            <p className="text-dark-500 text-sm">My Courses</p>
          </div>
          <div className="card p-6">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4"><HiOutlineUsers className="w-6 h-6 text-blue-500" /></div>
            <p className="text-2xl font-bold text-dark-900">{data?.total_students || 0}</p>
            <p className="text-dark-500 text-sm">Total Students</p>
          </div>
          <div className="card p-6">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-4"><HiOutlineClipboardCheck className="w-6 h-6 text-amber-500" /></div>
            <p className="text-2xl font-bold text-dark-900">{data?.pending_submissions?.length || 0}</p>
            <p className="text-dark-500 text-sm">Pending Reviews</p>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">My Courses</h3>
          <div className="space-y-4">
            {(data?.courses || []).map((c: any) => (
              <div key={c.id} className="flex items-center justify-between p-4 rounded-xl bg-dark-50">
                <div><p className="font-medium text-dark-900">{c.title}</p><p className="text-sm text-dark-500">{c.enrollment_count || 0} students</p></div>
                <div className="text-right"><p className="text-sm font-medium text-dark-900">{Math.round(c.avg_progress || 0)}%</p><p className="text-xs text-dark-400">avg progress</p></div>
              </div>
            ))}
            {(!data?.courses || data.courses.length === 0) && <p className="text-center text-dark-400 py-8">No courses yet</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-dark-900">My Dashboard</h1>
        <p className="text-dark-500 mt-1">Welcome back, {user?.first_name}. Keep up the great work!</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4"><HiOutlineAcademicCap className="w-6 h-6 text-primary-400" /></div>
          <p className="text-2xl font-bold text-dark-900">{data?.overall_progress?.total_courses || 0}</p>
          <p className="text-dark-500 text-sm">Enrolled Courses</p>
        </div>
        <div className="card p-6">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4"><HiOutlineClipboardCheck className="w-6 h-6 text-green-500" /></div>
          <p className="text-2xl font-bold text-dark-900">{data?.overall_progress?.completed_courses || 0}</p>
          <p className="text-dark-500 text-sm">Completed</p>
        </div>
        <div className="card p-6">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4"><HiOutlineTrendingUp className="w-6 h-6 text-blue-500" /></div>
          <p className="text-2xl font-bold text-dark-900">{Math.round(data?.overall_progress?.avg_progress || 0)}%</p>
          <p className="text-dark-500 text-sm">Average Progress</p>
        </div>
      </div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-6">My Courses</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {(data?.enrolled_courses || []).map((c: any) => (
            <div key={c.id} className="p-4 rounded-xl border border-dark-100 hover:border-primary-200 transition-colors">
              <h4 className="font-medium text-dark-900">{c.title}</h4>
              <p className="text-sm text-dark-500 mt-1">{c.instructor_first_name} {c.instructor_last_name}</p>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-dark-500 mb-1"><span>Progress</span><span>{Math.round(c.progress || 0)}%</span></div>
                <div className="w-full bg-dark-100 rounded-full h-2"><div className="bg-primary-300 h-2 rounded-full transition-all" style={{ width: `${c.progress || 0}%` }} /></div>
              </div>
            </div>
          ))}
          {(!data?.enrolled_courses || data.enrolled_courses.length === 0) && <div className="col-span-2 text-center text-dark-400 py-8">No courses enrolled yet</div>}
        </div>
      </div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-6">Upcoming Assignments</h3>
        <div className="space-y-3">
          {(data?.upcoming_assignments || []).map((a: any) => (
            <div key={a.id} className="flex items-center justify-between p-4 rounded-xl bg-dark-50">
              <div><p className="font-medium text-dark-900">{a.title}</p><p className="text-sm text-dark-500">{a.course_title}</p></div>
              <span className="text-sm text-primary-400 font-medium">Due {new Date(a.due_date).toLocaleDateString()}</span>
            </div>
          ))}
          {(!data?.upcoming_assignments || data.upcoming_assignments.length === 0) && <p className="text-center text-dark-400 py-4">No upcoming assignments</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
