import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineX, HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineCalendar, HiOutlineClipboardList, HiOutlineVideoCamera } from 'react-icons/hi';

const Calendar = () => {
  const { user } = useAuthStore();
  const [events, setEvents] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', description: '', event_type: 'event', start_time: '', end_time: '', location: '', is_online: false, meeting_url: '', color: '#38BDF8' });

  const canCreate = ['admin', 'instructor', 'super_admin'].includes(user?.role || '');

  useEffect(() => {
    api.get('/calendar').then(({ data }) => setEvents(data)).catch(() => {});
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleDateString('en', { month: 'long', year: 'numeric' });

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.start_time?.startsWith(dateStr));
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const selectedEvents = selectedDay ? events.filter(e => e.start_time?.startsWith(selectedDay)) : [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/calendar', form);
      toast.success('Event created!');
      setShowModal(false);
      const { data } = await api.get('/calendar');
      setEvents(data);
    } catch { toast.error('Failed to create event'); }
  };

  const eventTypeIcon = (type: string) => {
    if (type === 'assignment') return <HiOutlineClipboardList className="w-3.5 h-3.5" />;
    if (type === 'live_class') return <HiOutlineVideoCamera className="w-3.5 h-3.5" />;
    return <HiOutlineCalendar className="w-3.5 h-3.5" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-dark-900">Calendar</h1><p className="text-dark-500 mt-1">Track deadlines, events, and live classes</p></div>
        {canCreate && <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2"><HiOutlinePlus className="w-5 h-5" /> Add Event</button>}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="w-10 h-10 rounded-xl border border-dark-200 flex items-center justify-center hover:border-primary-300 transition-colors">
              <HiOutlineChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-dark-900">{monthName}</h2>
            <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="w-10 h-10 rounded-xl border border-dark-200 flex items-center justify-center hover:border-primary-300 transition-colors">
              <HiOutlineChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-medium text-dark-400 py-2">{d}</div>
            ))}
            {days.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} />;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = getEventsForDay(day);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDay;

              return (
                <button key={day} onClick={() => setSelectedDay(dateStr)}
                  className={`relative min-h-[80px] p-1.5 rounded-xl text-left transition-all ${
                    isSelected ? 'bg-primary-50 ring-2 ring-primary-300' :
                    isToday ? 'bg-primary-50/50' :
                    'hover:bg-dark-50'
                  }`}>
                  <span className={`text-sm font-medium block mb-1 ${isToday ? 'w-7 h-7 rounded-full bg-primary-300 text-white flex items-center justify-center' : 'text-dark-700 pl-1'}`}>
                    {day}
                  </span>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((ev, idx) => (
                      <div key={idx} className="text-[10px] px-1.5 py-0.5 rounded truncate font-medium text-white" style={{ backgroundColor: ev.color || '#38BDF8' }}>
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && <p className="text-[10px] text-dark-400 pl-1">+{dayEvents.length - 3} more</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Detail Sidebar */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-dark-900 mb-4">
            {selectedDay ? new Date(selectedDay + 'T12:00:00').toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Select a Day'}
          </h3>
          {selectedEvents.length > 0 ? (
            <div className="space-y-3">
              {selectedEvents.map((ev) => (
                <div key={ev.id} className="p-4 rounded-xl border-l-4" style={{ borderColor: ev.color || '#38BDF8', backgroundColor: `${ev.color || '#38BDF8'}10` }}>
                  <div className="flex items-center gap-2 mb-1">
                    {eventTypeIcon(ev.event_type)}
                    <span className="text-xs font-medium text-dark-500 uppercase">{ev.event_type?.replace('_', ' ')}</span>
                  </div>
                  <h4 className="font-semibold text-dark-900">{ev.title}</h4>
                  {ev.course_title && <p className="text-sm text-dark-500">{ev.course_title}</p>}
                  {ev.description && <p className="text-sm text-dark-500 mt-1">{ev.description}</p>}
                  {ev.start_time && <p className="text-xs text-dark-400 mt-2">{new Date(ev.start_time).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>}
                  {ev.meeting_url && (
                    <a href={ev.meeting_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-2 text-sm text-primary-400 hover:text-primary-500 font-medium">
                      <HiOutlineVideoCamera className="w-4 h-4" /> Join Meeting
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <HiOutlineCalendar className="w-10 h-10 text-dark-200 mx-auto mb-2" />
              <p className="text-dark-400 text-sm">{selectedDay ? 'No events this day' : 'Click a day to see events'}</p>
            </div>
          )}

          {/* Upcoming */}
          <h4 className="text-sm font-semibold text-dark-900 mt-8 mb-3">Upcoming</h4>
          <div className="space-y-2">
            {events.filter(e => new Date(e.start_time) >= new Date()).slice(0, 5).map((ev) => (
              <div key={ev.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-50">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color || '#38BDF8' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark-900 truncate">{ev.title}</p>
                  <p className="text-xs text-dark-400">{new Date(ev.start_time).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8">
            <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-dark-900">New Event</h2><button onClick={() => setShowModal(false)} className="text-dark-400 hover:text-dark-600"><HiOutlineX className="w-6 h-6" /></button></div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required /></div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-20 resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Type</label>
                  <select value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className="input-field">
                    <option value="event">Event</option><option value="live_class">Live Class</option><option value="workshop">Workshop</option><option value="exam">Exam</option>
                  </select>
                </div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Color</label>
                  <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input-field h-[46px] p-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Start</label><input type="datetime-local" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="input-field" required /></div>
                <div><label className="block text-sm font-medium text-dark-700 mb-1.5">End</label><input type="datetime-local" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="input-field" /></div>
              </div>
              <div><label className="block text-sm font-medium text-dark-700 mb-1.5">Meeting URL (optional)</label><input type="url" value={form.meeting_url} onChange={(e) => setForm({ ...form, meeting_url: e.target.value })} className="input-field" placeholder="https://zoom.us/j/..." /></div>
              <button type="submit" className="btn-primary w-full">Create Event</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
