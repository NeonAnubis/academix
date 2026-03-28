import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineSearch, HiOutlineAcademicCap, HiOutlineUsers, HiOutlineCreditCard,
  HiOutlineChatAlt2, HiOutlineChevronDown,
  HiOutlineBookOpen, HiOutlineLightningBolt, HiOutlineMail,
} from 'react-icons/hi';

const categories = [
  { icon: HiOutlineAcademicCap, title: 'Getting Started', description: 'Learn the basics of Academix', articles: [
    { q: 'How do I register my institution?', a: 'Click "Get Started" on the landing page, fill in your institution details, create an admin account, and you\'re ready to go. Your institution gets a unique slug (URL code) for login.' },
    { q: 'How do I add students and instructors?', a: 'Navigate to Users in the sidebar, click "Add User", fill in their details, and select their role (student or instructor). They\'ll receive credentials to log in with your institution code.' },
    { q: 'How do I create my first course?', a: 'Go to Courses, click "New Course", fill in the title, description, category, and duration. After creating the course, you can add lessons and assignments. Publish the course when ready for students.' },
  ]},
  { icon: HiOutlineBookOpen, title: 'Courses & Lessons', description: 'Managing your curriculum', articles: [
    { q: 'How do I add lessons to a course?', a: 'Open the course detail page, then use the lesson management section to add new lessons with content, videos, and set the order. Mark lessons as published when ready.' },
    { q: 'Can students track their progress?', a: 'Yes! Students see progress bars on each enrolled course. As they complete lessons, the progress updates automatically. The dashboard shows overall completion statistics.' },
    { q: 'How do assignments work?', a: 'Create assignments from the Assignments page, attach them to courses, set due dates and max scores. Students submit their work, and instructors can grade submissions with feedback.' },
  ]},
  { icon: HiOutlineUsers, title: 'User Management', description: 'Managing roles and access', articles: [
    { q: 'What roles are available?', a: 'Academix supports four roles: Super Admin (platform-wide access), Admin (institution management), Instructor (course management, grading), and Student (course enrollment, learning).' },
    { q: 'How does multi-tenancy work?', a: 'Each institution operates in complete isolation. Data is separated by tenant — students, courses, and all content belong only to their institution. Login requires both institution code and credentials.' },
    { q: 'Can I deactivate a user?', a: 'Yes, admins can deactivate users from the Users page. Deactivated users cannot log in but their data is preserved for records.' },
  ]},
  { icon: HiOutlineCreditCard, title: 'Billing & Subscriptions', description: 'Plans and payments', articles: [
    { q: 'What plans are available?', a: 'We offer four plans: Free (50 students, 5 instructors), Starter ($49/mo, 200 students), Professional ($149/mo, 1000 students), and Enterprise ($499/mo, unlimited).' },
    { q: 'How do I upgrade my plan?', a: 'Go to Billing in the sidebar, review available plans, and click "Select Plan" on the desired plan. The upgrade takes effect immediately.' },
    { q: 'Can I see payment history?', a: 'Yes, the Billing page shows your complete payment history including amounts, dates, and status of each transaction.' },
  ]},
  { icon: HiOutlineChatAlt2, title: 'AI Tutor', description: 'AI-powered learning assistant', articles: [
    { q: 'How does the AI Tutor work?', a: 'The AI Tutor uses OpenAI\'s GPT models to provide personalized learning assistance. Ask questions about any topic, get explanations, and receive help with course materials. Chat history is saved for reference.' },
    { q: 'Can the AI generate quizzes?', a: 'Yes! Instructors can use the AI to generate multiple-choice quiz questions on any topic with customizable difficulty levels.' },
    { q: 'Is the AI Tutor available on all plans?', a: 'The AI Tutor is available on all plans. Usage may vary based on your subscription tier.' },
  ]},
  { icon: HiOutlineLightningBolt, title: 'Gamification', description: 'XP, badges, and leaderboards', articles: [
    { q: 'How do I earn XP?', a: 'Earn XP by completing lessons (+10 XP), posting in discussions (+5 XP), maintaining daily streaks (+5 XP/day), completing courses (+100 XP), and earning certificates (+100 XP).' },
    { q: 'What badges can I earn?', a: 'There are 12 badges covering lesson milestones, course completions, grade achievements, streaks, and community participation. View all badges on the Leaderboard page.' },
    { q: 'How do streaks work?', a: 'Log in and engage with the platform daily to build your streak. Missing a day resets the streak. Longer streaks unlock special badges and earn bonus XP.' },
  ]},
];

const HelpCenter = () => {
  const [search, setSearch] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<number | null>(0);
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);

  const filteredCategories = search
    ? categories.map(cat => ({
        ...cat,
        articles: cat.articles.filter(a => a.q.toLowerCase().includes(search.toLowerCase()) || a.a.toLowerCase().includes(search.toLowerCase())),
      })).filter(cat => cat.articles.length > 0)
    : categories;

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-dark-900">Help Center</h1>
        <p className="text-dark-500 mt-2">Find answers to your questions about Academix</p>
        <div className="relative mt-6">
          <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 w-5 h-5" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-12 text-lg py-4" placeholder="Search for help..." />
        </div>
      </div>

      {!search && (
        <div className="grid md:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <button key={i} onClick={() => setExpandedCategory(i)} className={`card p-6 text-left transition-all ${expandedCategory === i ? 'ring-2 ring-primary-300 border-primary-200' : ''}`}>
              <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4">
                <cat.icon className="w-6 h-6 text-primary-400" />
              </div>
              <h3 className="font-semibold text-dark-900">{cat.title}</h3>
              <p className="text-sm text-dark-500 mt-1">{cat.description}</p>
              <p className="text-xs text-primary-400 font-medium mt-2">{cat.articles.length} articles</p>
            </button>
          ))}
        </div>
      )}

      {/* FAQ Accordion */}
      <div className="max-w-3xl mx-auto space-y-3">
        {filteredCategories.map((cat, ci) => (
          <div key={ci}>
            {search && <h3 className="text-lg font-semibold text-dark-900 mb-3 mt-6">{cat.title}</h3>}
            {(search || expandedCategory === ci) && cat.articles.map((article, ai) => {
              const key = `${ci}-${ai}`;
              const isOpen = expandedArticle === key;
              return (
                <div key={key} className="card overflow-hidden mb-2">
                  <button onClick={() => setExpandedArticle(isOpen ? null : key)} className="w-full flex items-center justify-between p-5 text-left">
                    <span className="font-medium text-dark-900 pr-4">{article.q}</span>
                    <HiOutlineChevronDown className={`w-5 h-5 text-dark-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <p className="px-5 pb-5 text-dark-600 leading-relaxed">{article.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Contact */}
      <div className="card p-8 text-center max-w-2xl mx-auto">
        <HiOutlineMail className="w-12 h-12 text-primary-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-dark-900 mb-2">Still Need Help?</h3>
        <p className="text-dark-500 mb-4">Our support team is ready to assist you with any questions.</p>
        <a href="mailto:support@academix.com" className="btn-primary inline-flex items-center gap-2">
          <HiOutlineMail className="w-5 h-5" /> Contact Support
        </a>
      </div>
    </div>
  );
};

export default HelpCenter;
