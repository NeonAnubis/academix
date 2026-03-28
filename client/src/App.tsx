import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Users from './pages/Users';
import Billing from './pages/Billing';
import AITutor from './pages/AITutor';
import Announcements from './pages/Announcements';
import Grades from './pages/Grades';
import Assignments from './pages/Assignments';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import MyCourses from './pages/MyCourses';
import Discussions from './pages/Discussions';
import Certificates from './pages/Certificates';
import Calendar from './pages/Calendar';
import Leaderboard from './pages/Leaderboard';
import Analytics from './pages/Analytics';
import TenantSettings from './pages/TenantSettings';
import HelpCenter from './pages/HelpCenter';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', background: '#111827', color: '#fff' },
      }} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/my-courses" element={<MyCourses />} />
          <Route path="/users" element={<ProtectedRoute roles={['admin', 'super_admin']}><Users /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute roles={['admin', 'super_admin']}><Billing /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute roles={['admin', 'super_admin']}><Analytics /></ProtectedRoute>} />
          <Route path="/tenant-settings" element={<ProtectedRoute roles={['admin', 'super_admin']}><TenantSettings /></ProtectedRoute>} />
          <Route path="/ai-tutor" element={<AITutor />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/grades" element={<Grades />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/discussions" element={<Discussions />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
