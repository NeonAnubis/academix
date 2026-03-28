import { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineX, HiOutlineSearch } from 'react-icons/hi';

const Users = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', role: 'student' });

  const fetchUsers = async () => {
    try { const { data } = await api.get('/auth/users', { params: { role: filter || undefined } }); setUsers(data); }
    catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [filter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/users', form);
      toast.success('User created!');
      setShowModal(false);
      setForm({ first_name: '', last_name: '', email: '', password: '', role: 'student' });
      fetchUsers();
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed to create user'); }
  };

  const toggleActive = async (userId: string, isActive: boolean) => {
    try { await api.put(`/auth/users/${userId}`, { is_active: !isActive }); toast.success(isActive ? 'User deactivated' : 'User activated'); fetchUsers(); }
    catch { toast.error('Failed to update user'); }
  };

  const filteredUsers = users.filter(u => `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Users</h1><p className="text-dark-500 mt-1">Manage students and instructors</p></div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> Add User</button>
      </div>
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-12" placeholder="Search users..." />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-50">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Name</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Email</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Role</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Last Login</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-dark-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="border-t border-dark-50 hover:bg-dark-50/50">
                  <td className="py-4 px-6"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center"><span className="text-primary-500 font-semibold text-sm">{u.first_name[0]}{u.last_name[0]}</span></div><span className="font-medium text-dark-900">{u.first_name} {u.last_name}</span></div></td>
                  <td className="py-4 px-6 text-dark-500 text-sm">{u.email}</td>
                  <td className="py-4 px-6"><span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${u.role === 'admin' ? 'bg-dark-900 text-white' : u.role === 'instructor' ? 'bg-primary-100 text-primary-600' : 'bg-dark-100 text-dark-600'}`}>{u.role}</span></td>
                  <td className="py-4 px-6"><span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td className="py-4 px-6 text-dark-500 text-sm">{u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}</td>
                  <td className="py-4 px-6"><button onClick={() => toggleActive(u.id, u.is_active)} className="text-sm text-primary-400 hover:text-primary-500 font-medium">{u.is_active ? 'Deactivate' : 'Activate'}</button></td>
                </tr>
              ))}
              {filteredUsers.length === 0 && <tr><td colSpan={6} className="py-12 text-center text-dark-400">No users found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-dark-900">Add User</h2><button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button></div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">First Name</label><input type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="input-field" required /></div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Last Name</label><input type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="input-field" required /></div>
              </div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Role</label><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field"><option value="student">Student</option><option value="instructor">Instructor</option></select></div>
              <button type="submit" className="btn-primary w-full">Add User</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
