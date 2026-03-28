import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const Register = () => {
  const [form, setForm] = useState({
    institution_name: '', slug: '', first_name: '', last_name: '', email: '', password: '', confirm_password: '',
  });
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'institution_name') {
      setForm((prev) => ({ ...prev, slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    try {
      await register(form);
      toast.success('Institution registered successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&q=80" alt="Education" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900/90 to-primary-400/30 flex items-center justify-center">
          <div className="text-center text-white p-12">
            <h2 className="text-4xl font-bold mb-4">Join Academix</h2>
            <p className="text-xl text-dark-300">Register your institution and start transforming education today</p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-xl bg-dark-900 flex items-center justify-center">
              <HiOutlineAcademicCap className="w-7 h-7 text-primary-300" />
            </div>
            <span className="text-2xl font-bold text-dark-900">Academix</span>
          </Link>

          <h1 className="text-3xl font-bold text-dark-900 mb-2">Register Institution</h1>
          <p className="text-dark-500 mb-8">Create your educational institution on Academix</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Institution Name</label>
              <input type="text" name="institution_name" value={form.institution_name} onChange={handleChange} className="input-field" placeholder="e.g., Pacific University" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Institution Code (URL slug)</label>
              <input type="text" name="slug" value={form.slug} onChange={handleChange} className="input-field" placeholder="pacific-university" required />
              <p className="text-xs text-dark-400 mt-1">Used for login: academix.com/{form.slug || 'your-code'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1.5">First Name</label>
                <input type="text" name="first_name" value={form.first_name} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1.5">Last Name</label>
                <input type="text" name="last_name" value={form.last_name} onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" placeholder="admin@institution.edu" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" placeholder="Minimum 6 characters" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">Confirm Password</label>
              <input type="password" name="confirm_password" value={form.confirm_password} onChange={handleChange} className="input-field" required />
            </div>
            <button type="submit" className="btn-primary w-full py-3.5 mt-2" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Institution'}
            </button>
          </form>

          <p className="text-center text-dark-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 font-semibold hover:text-primary-500">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
