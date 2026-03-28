import { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlineCog, HiOutlineColorSwatch, HiOutlineGlobe, HiOutlinePhotograph, HiOutlineUsers, HiOutlineAcademicCap, HiOutlineChartBar } from 'react-icons/hi';

const TenantSettings = () => {
  const [tenant, setTenant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', domain: '', logo_url: '', primary_color: '#38BDF8' });

  useEffect(() => {
    api.get('/tenant/settings').then(({ data }) => {
      setTenant(data);
      setForm({ name: data.name || '', domain: data.domain || '', logo_url: data.logo_url || '', primary_color: data.primary_color || '#38BDF8' });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/tenant/settings', form);
      setTenant({ ...tenant, ...data });
      toast.success('Settings saved!');
    } catch { toast.error('Failed to save settings'); }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-bold text-dark-900">Institution Settings</h1><p className="text-dark-500 mt-1">Customize your institution's branding and configuration</p></div>

      {/* Usage Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 text-center">
          <HiOutlineUsers className="w-8 h-8 text-primary-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-dark-900">{tenant?.student_count || 0}</p>
          <p className="text-sm text-dark-500">Students</p>
          <p className="text-xs text-dark-400 mt-1">of {tenant?.max_students === -1 ? 'Unlimited' : tenant?.max_students}</p>
        </div>
        <div className="card p-5 text-center">
          <HiOutlineAcademicCap className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-dark-900">{tenant?.instructor_count || 0}</p>
          <p className="text-sm text-dark-500">Instructors</p>
          <p className="text-xs text-dark-400 mt-1">of {tenant?.max_instructors === -1 ? 'Unlimited' : tenant?.max_instructors}</p>
        </div>
        <div className="card p-5 text-center">
          <HiOutlineChartBar className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-dark-900">{tenant?.course_count || 0}</p>
          <p className="text-sm text-dark-500">Courses</p>
        </div>
        <div className="card p-5 text-center">
          <HiOutlineCog className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-dark-900 capitalize">{tenant?.subscription_plan || 'Free'}</p>
          <p className="text-sm text-dark-500">Plan</p>
          {tenant?.current_period_end && <p className="text-xs text-dark-400 mt-1">Renews {new Date(tenant.current_period_end).toLocaleDateString()}</p>}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6 flex items-center gap-2"><HiOutlineCog className="w-5 h-5 text-primary-400" /> General Settings</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Institution Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Custom Domain</label>
              <div className="flex items-center gap-2">
                <HiOutlineGlobe className="w-5 h-5 text-dark-400" />
                <input type="text" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="input-field" placeholder="learn.yourdomain.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Logo URL</label>
              <div className="flex items-center gap-2">
                <HiOutlinePhotograph className="w-5 h-5 text-dark-400" />
                <input type="url" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} className="input-field" placeholder="https://..." />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Brand Color</label>
              <div className="flex items-center gap-3">
                <HiOutlineColorSwatch className="w-5 h-5 text-dark-400" />
                <input type="color" value={form.primary_color} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} className="w-12 h-10 rounded-lg border border-dark-200 cursor-pointer" />
                <input type="text" value={form.primary_color} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} className="input-field w-32 font-mono" />
              </div>
            </div>
            <button type="submit" className="btn-primary">Save Changes</button>
          </form>
        </div>

        {/* Branding Preview */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-6 flex items-center gap-2"><HiOutlineColorSwatch className="w-5 h-5 text-primary-400" /> Branding Preview</h3>
          <div className="rounded-xl overflow-hidden border border-dark-200">
            <div className="h-14 flex items-center px-4 gap-3" style={{ backgroundColor: form.primary_color }}>
              {form.logo_url ? <img src={form.logo_url} alt="" className="w-8 h-8 rounded object-cover" /> : <HiOutlineAcademicCap className="w-6 h-6 text-white" />}
              <span className="text-white font-bold">{form.name || 'Your Institution'}</span>
            </div>
            <div className="p-6 bg-dark-50">
              <div className="flex gap-3">
                <button className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: form.primary_color }}>Primary Button</button>
                <button className="px-4 py-2 rounded-lg text-sm font-medium border-2" style={{ borderColor: form.primary_color, color: form.primary_color }}>Outline Button</button>
              </div>
              <div className="mt-4 p-4 bg-white rounded-lg">
                <div className="h-2 rounded-full bg-dark-100 w-full"><div className="h-2 rounded-full w-3/4" style={{ backgroundColor: form.primary_color }} /></div>
                <p className="text-sm text-dark-500 mt-2">Progress bar preview</p>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-50">
              <span className="text-sm text-dark-600">Institution Slug</span>
              <span className="text-sm font-mono text-dark-900">{tenant?.slug}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-50">
              <span className="text-sm text-dark-600">Created</span>
              <span className="text-sm text-dark-900">{tenant?.created_at ? new Date(tenant.created_at).toLocaleDateString() : '-'}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-50">
              <span className="text-sm text-dark-600">Subscription Status</span>
              <span className="text-sm font-medium text-green-600 capitalize">{tenant?.subscription_status || 'active'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantSettings;
