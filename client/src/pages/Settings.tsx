import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, setUser } = useAuthStore();
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { const { data } = await api.put(`/auth/users/${user?.id}`, form); setUser({ ...user!, ...data }); toast.success('Profile updated!'); }
    catch { toast.error('Failed to update profile'); }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) return toast.error('Passwords do not match');
    try {
      await api.put('/auth/change-password', { current_password: passwordForm.current_password, new_password: passwordForm.new_password });
      toast.success('Password changed!'); setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed to change password'); }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div><h1 className="text-3xl font-bold text-dark-900">Settings</h1><p className="text-dark-500 mt-1">Manage your account settings</p></div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-6">Profile Information</h3>
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-dark-700 mb-1.5">First Name</label><input type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Last Name</label><input type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="input-field" /></div>
          </div>
          <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Email</label><input type="email" value={user?.email || ''} className="input-field bg-dark-50" disabled /></div>
          <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Phone</label><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" /></div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dark-900 mb-6">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Current Password</label><input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} className="input-field" required /></div>
          <div><label className="block text-sm font-medium text-dark-700 mb-1.5">New Password</label><input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} className="input-field" required /></div>
          <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Confirm New Password</label><input type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} className="input-field" required /></div>
          <button type="submit" className="btn-primary">Change Password</button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
