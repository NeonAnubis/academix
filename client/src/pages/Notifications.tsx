import { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlineBell } from 'react-icons/hi';

const Notifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/notifications').then(({ data }) => { setNotifications(data); setLoading(false); }); }, []);

  const markAsRead = async (id: string) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    toast.success('All marked as read');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Notifications</h1><p className="text-dark-500 mt-1">Stay updated with your activity</p></div>
        {notifications.some((n) => !n.is_read) && <button onClick={markAllRead} className="btn-outline text-sm">Mark All Read</button>}
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div> :
        notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} onClick={() => !n.is_read && markAsRead(n.id)} className={`card p-5 cursor-pointer transition-all ${!n.is_read ? 'border-primary-200 bg-primary-50/20' : ''}`}>
                <div className="flex items-start gap-3">
                  {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 flex-shrink-0" />}
                  <div><p className="font-medium text-dark-900">{n.title}</p><p className="text-sm text-dark-500 mt-1">{n.message}</p><p className="text-xs text-dark-400 mt-2">{new Date(n.created_at).toLocaleString()}</p></div>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="card p-12 text-center"><HiOutlineBell className="w-12 h-12 text-dark-200 mx-auto mb-3" /><p className="text-dark-400">No notifications</p></div>
      }
    </div>
  );
};

export default Notifications;
