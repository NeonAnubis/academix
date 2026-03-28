import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [slug, setSlug] = useState('');
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password, slug);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80" alt="Education" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900/90 to-primary-400/30 flex items-center justify-center">
          <div className="text-center text-white p-12">
            <h2 className="text-4xl font-bold mb-4">Welcome Back</h2>
            <p className="text-xl text-dark-300">Continue your educational journey with Academix</p>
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

          <h1 className="text-3xl font-bold text-dark-900 mb-2">Sign In</h1>
          <p className="text-dark-500 mb-8">Enter your credentials to access your institution</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-2">Institution Code</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="input-field" placeholder="e.g., pacific-university" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-2">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@institution.edu" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="Enter your password" required />
            </div>
            <button type="submit" className="btn-primary w-full py-3.5" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-dark-500 mt-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 font-semibold hover:text-primary-500">Register your institution</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
