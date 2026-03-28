import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  HiOutlinePlay, HiOutlineCheck, HiOutlineClock, HiOutlineUsers,
  HiOutlineAcademicCap, HiOutlineBookOpen, HiOutlineChevronRight,
  HiOutlineClipboardList, HiOutlineLockClosed, HiOutlineArrowLeft,
} from 'react-icons/hi';

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [course, setCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/courses/${id}`).then(({ data }) => {
      setCourse(data);
      if (data.lessons?.length > 0) setActiveLesson(data.lessons[0]);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load course'); setLoading(false); });
  }, [id]);

  const handleEnroll = async () => {
    try {
      await api.post(`/courses/${id}/enroll`);
      toast.success('Enrolled successfully!');
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data);
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed to enroll'); }
  };

  const handleCompleteLesson = async (lessonId: string) => {
    try {
      await api.post(`/lessons/${lessonId}/progress`, { is_completed: true, time_spent_minutes: 15 });
      toast.success('Lesson completed! +10 XP');
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data);
    } catch { toast.error('Failed to mark complete'); }
  };

  const isLessonCompleted = (lessonId: string) =>
    course?.lesson_progress?.some((lp: any) => lp.lesson_id === lessonId && lp.is_completed);

  if (loading) return <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;
  if (!course) return <div className="text-center py-20 text-dark-400">Course not found</div>;

  const progress = course.enrollment?.progress || 0;
  const isEnrolled = !!course.enrollment;
  const completedLessons = course.lesson_progress?.filter((lp: any) => lp.is_completed).length || 0;

  return (
    <div className="space-y-6">
      <Link to="/courses" className="inline-flex items-center gap-2 text-dark-500 hover:text-dark-900 transition-colors">
        <HiOutlineArrowLeft className="w-4 h-4" /> Back to Courses
      </Link>

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-dark-900 h-64">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover opacity-40" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-dark-900 to-primary-500/30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/90 via-dark-900/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          {course.category && <span className="px-3 py-1 bg-primary-300/20 text-primary-200 text-xs rounded-full font-medium border border-primary-300/30">{course.category}</span>}
          <h1 className="text-3xl font-bold text-white mt-3">{course.title}</h1>
          <div className="flex items-center gap-6 mt-3 text-dark-300 text-sm">
            <span className="flex items-center gap-1"><HiOutlineUsers className="w-4 h-4" /> {course.enrollment_count} students</span>
            <span className="flex items-center gap-1"><HiOutlineClock className="w-4 h-4" /> {course.duration_hours}h</span>
            <span className="flex items-center gap-1"><HiOutlineBookOpen className="w-4 h-4" /> {course.lessons?.length || 0} lessons</span>
            {course.instructor_first_name && <span className="flex items-center gap-1"><HiOutlineAcademicCap className="w-4 h-4" /> {course.instructor_first_name} {course.instructor_last_name}</span>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content - Lesson Viewer */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lesson Content */}
          {activeLesson && (
            <motion.div key={activeLesson.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-dark-900">{activeLesson.title}</h2>
                {isEnrolled && !isLessonCompleted(activeLesson.id) && (
                  <button onClick={() => handleCompleteLesson(activeLesson.id)} className="btn-primary text-sm flex items-center gap-2">
                    <HiOutlineCheck className="w-4 h-4" /> Mark Complete
                  </button>
                )}
                {isLessonCompleted(activeLesson.id) && (
                  <span className="flex items-center gap-1 text-green-600 font-medium text-sm"><HiOutlineCheck className="w-5 h-5" /> Completed</span>
                )}
              </div>

              {activeLesson.video_url && (
                <div className="aspect-video bg-dark-900 rounded-xl mb-6 flex items-center justify-center">
                  <div className="text-center text-dark-400">
                    <HiOutlinePlay className="w-16 h-16 mx-auto mb-2" />
                    <p>Video Player</p>
                  </div>
                </div>
              )}

              <div className="prose max-w-none text-dark-600 leading-relaxed">
                <p>{activeLesson.content}</p>
              </div>

              {activeLesson.duration_minutes > 0 && (
                <div className="mt-4 flex items-center gap-2 text-sm text-dark-400">
                  <HiOutlineClock className="w-4 h-4" /> {activeLesson.duration_minutes} min
                </div>
              )}
            </motion.div>
          )}

          {/* About Course */}
          <div className="card p-8">
            <h3 className="text-lg font-semibold text-dark-900 mb-4">About This Course</h3>
            <p className="text-dark-600 leading-relaxed">{course.description}</p>
          </div>

          {/* Assignments */}
          {course.assignments?.length > 0 && (
            <div className="card p-8">
              <h3 className="text-lg font-semibold text-dark-900 mb-4 flex items-center gap-2">
                <HiOutlineClipboardList className="w-5 h-5 text-primary-400" /> Assignments
              </h3>
              <div className="space-y-3">
                {course.assignments.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between p-4 rounded-xl bg-dark-50">
                    <div>
                      <p className="font-medium text-dark-900">{a.title}</p>
                      <p className="text-sm text-dark-500">{a.max_score} points</p>
                    </div>
                    {a.due_date && (
                      <span className={`text-sm font-medium ${new Date(a.due_date) < new Date() ? 'text-red-500' : 'text-primary-400'}`}>
                        Due {new Date(a.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Curriculum */}
        <div className="space-y-6">
          {/* Enrollment Card */}
          {!isEnrolled && user?.role === 'student' && (
            <div className="card p-6 text-center border-primary-200">
              {course.price > 0 && <p className="text-3xl font-bold text-dark-900 mb-2">${course.price}</p>}
              <button onClick={handleEnroll} className="btn-primary w-full text-lg py-3.5">
                {course.price > 0 ? 'Enroll Now' : 'Enroll for Free'}
              </button>
            </div>
          )}

          {/* Progress */}
          {isEnrolled && (
            <div className="card p-6">
              <h3 className="font-semibold text-dark-900 mb-3">Your Progress</h3>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-dark-500">{completedLessons} of {course.lessons?.length || 0} lessons</span>
                <span className="font-bold text-dark-900">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-dark-100 rounded-full h-3">
                <div className="bg-gradient-to-r from-primary-300 to-primary-400 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }} />
              </div>
              {progress >= 100 && (
                <p className="text-green-600 font-medium text-sm mt-3 flex items-center gap-1">
                  <HiOutlineCheck className="w-4 h-4" /> Course Completed!
                </p>
              )}
            </div>
          )}

          {/* Lesson List */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-dark-100">
              <h3 className="font-semibold text-dark-900">Course Curriculum</h3>
              <p className="text-sm text-dark-400 mt-1">{course.lessons?.length || 0} lessons &middot; {course.duration_hours}h total</p>
            </div>
            <div className="divide-y divide-dark-50">
              {(course.lessons || []).map((lesson: any, idx: number) => {
                const completed = isLessonCompleted(lesson.id);
                const isActive = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${
                      isActive ? 'bg-primary-50 border-l-4 border-primary-300' : 'hover:bg-dark-50'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      completed ? 'bg-green-100 text-green-600' :
                      isActive ? 'bg-primary-100 text-primary-500' :
                      'bg-dark-100 text-dark-400'
                    }`}>
                      {completed ? <HiOutlineCheck className="w-4 h-4" /> :
                       !isEnrolled && idx > 0 ? <HiOutlineLockClosed className="w-3.5 h-3.5" /> :
                       <span className="text-xs font-medium">{idx + 1}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${isActive ? 'text-primary-500' : 'text-dark-900'}`}>{lesson.title}</p>
                      {lesson.duration_minutes > 0 && (
                        <p className="text-xs text-dark-400">{lesson.duration_minutes} min</p>
                      )}
                    </div>
                    <HiOutlineChevronRight className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-primary-400' : 'text-dark-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
