import { useState, useEffect } from 'react';
import api from '../lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { HiOutlineUsers, HiOutlineAcademicCap, HiOutlineCash, HiOutlineBadgeCheck } from 'react-icons/hi';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Analytics = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics').then(({ data }) => { setData(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;
  if (!data) return <div className="text-center py-12 text-dark-400">Failed to load analytics</div>;

  const overview = data.overview || {};
  const gradeData = data.grade_distribution ? [
    { name: 'A (90+)', value: parseInt(data.grade_distribution.a_count || 0) },
    { name: 'B (80-89)', value: parseInt(data.grade_distribution.b_count || 0) },
    { name: 'C (70-79)', value: parseInt(data.grade_distribution.c_count || 0) },
    { name: 'D (60-69)', value: parseInt(data.grade_distribution.d_count || 0) },
    { name: 'F (<60)', value: parseInt(data.grade_distribution.f_count || 0) },
  ].filter(g => g.value > 0) : [];

  const engagementData = DAYS.map((d, i) => ({
    name: d,
    value: parseInt(data.engagement_by_day?.find((e: any) => parseInt(e.day_of_week) === i)?.count || 0),
  }));

  const completionRate = overview.total_enrollments > 0
    ? Math.round((overview.completed_enrollments / overview.total_enrollments) * 100) : 0;

  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-bold text-dark-900">Analytics</h1><p className="text-dark-500 mt-1">Deep insights into your institution's performance</p></div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: overview.total_students, icon: HiOutlineUsers, color: 'bg-primary-50 text-primary-400', trend: `${data.active_users_7d} active this week` },
          { label: 'Total Courses', value: overview.total_courses, icon: HiOutlineAcademicCap, color: 'bg-blue-50 text-blue-500', trend: `${completionRate}% completion rate` },
          { label: 'Certificates', value: overview.certificates_issued, icon: HiOutlineBadgeCheck, color: 'bg-green-50 text-green-500', trend: `${overview.completed_enrollments} completions` },
          { label: 'Revenue', value: `$${parseFloat(overview.total_revenue || 0).toLocaleString()}`, icon: HiOutlineCash, color: 'bg-purple-50 text-purple-500', trend: 'All time' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-dark-900">{stat.value}</p>
            <p className="text-dark-500 text-sm">{stat.label}</p>
            <p className="text-xs text-dark-400 mt-1">{stat.trend}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">Enrollment & Completion Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.enrollment_trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} tickFormatter={(v: string) => new Date(v).toLocaleDateString('en', { month: 'short' })} />
              <YAxis />
              <Tooltip labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en', { month: 'long', year: 'numeric' })} />
              <Line type="monotone" dataKey="enrollments" stroke="#38BDF8" strokeWidth={3} name="Enrollments" />
              <Line type="monotone" dataKey="completions" stroke="#10B981" strokeWidth={3} name="Completions" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={gradeData} cx="50%" cy="50%" outerRadius={100} innerRadius={60} dataKey="value" label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {gradeData.map((_, i) => <Cell key={i} fill={['#10B981', '#38BDF8', '#F59E0B', '#F97316', '#EF4444'][i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">Course Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.course_performance || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis type="number" />
              <YAxis dataKey="title" type="category" width={150} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="students" fill="#38BDF8" radius={[0, 6, 6, 0]} name="Students" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6">Engagement by Day</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#0EA5E9" radius={[6, 6, 0, 0]} name="Enrollments" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Completion Rates & Top Students */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-4">Course Completion Rates</h3>
          <div className="space-y-4">
            {(data.completion_rates || []).map((c: any) => (
              <div key={c.title}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-dark-900 truncate">{c.title}</span>
                  <span className="text-dark-500">{c.rate || 0}% ({c.completed}/{c.total})</span>
                </div>
                <div className="w-full bg-dark-100 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-primary-300 to-primary-400 h-2.5 rounded-full" style={{ width: `${c.rate || 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-4">Top Performing Students</h3>
          <div className="space-y-3">
            {(data.top_students || []).slice(0, 8).map((s: any, i: number) => (
              <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-50">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  i < 3 ? 'bg-primary-100 text-primary-600' : 'bg-dark-100 text-dark-500'
                }`}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark-900">{s.first_name} {s.last_name}</p>
                  <p className="text-xs text-dark-400">{s.courses_enrolled} courses &middot; {s.avg_grade ? `${parseFloat(s.avg_grade).toFixed(1)}% avg` : 'No grades'}</p>
                </div>
                <span className="text-sm font-bold text-primary-400">{s.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {(data.recent_activity || []).map((a: any, i: number) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-dark-50">
              <div className={`w-2 h-2 rounded-full ${a.type === 'enrollment' ? 'bg-primary-400' : 'bg-green-500'}`} />
              <div className="flex-1">
                <p className="text-sm"><span className="font-medium text-dark-900">{a.name}</span> <span className="text-dark-500">{a.type === 'enrollment' ? 'enrolled in' : 'submitted'}</span> <span className="font-medium text-dark-900">{a.detail}</span></p>
              </div>
              <span className="text-xs text-dark-400">{new Date(a.time).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
