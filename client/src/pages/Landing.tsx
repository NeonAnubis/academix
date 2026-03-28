import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineAcademicCap,
  HiOutlineLightningBolt,
  HiOutlineChartBar,
  HiOutlineShieldCheck,
  HiOutlineCreditCard,
  HiOutlineChatAlt2,
  HiOutlineCheck,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineArrowRight,
} from 'react-icons/hi';

const features = [
  { icon: HiOutlineAcademicCap, title: 'Multi-Tenant Architecture', description: 'Each institution gets its own isolated environment with custom branding and complete data separation.' },
  { icon: HiOutlineChatAlt2, title: 'AI-Powered Tutoring', description: 'Integrated OpenAI-powered AI tutor that helps students learn and provides personalized assistance.' },
  { icon: HiOutlineChartBar, title: 'Real-Time Analytics', description: 'Track student progress, course performance, and institutional metrics with customized dashboards.' },
  { icon: HiOutlineLightningBolt, title: 'Course Management', description: 'Create, manage, and deliver courses with lessons, assignments, and automated grading.' },
  { icon: HiOutlineCreditCard, title: 'Automated Billing', description: 'Subscription-based billing with multiple plans, automatic invoicing, and payment processing.' },
  { icon: HiOutlineShieldCheck, title: 'Role-Based Access', description: 'Granular permissions for administrators, instructors, and students with secure authentication.' },
];

const plans = [
  { name: 'Free', price: '$0', period: '/month', description: 'Perfect for small institutions', features: ['Up to 50 students', '5 instructors', 'Basic LMS features', 'Email support'], highlighted: false },
  { name: 'Starter', price: '$49', period: '/month', description: 'For growing institutions', features: ['Up to 200 students', '20 instructors', 'Full LMS features', 'Priority support', 'Analytics dashboard'], highlighted: false },
  { name: 'Professional', price: '$149', period: '/month', description: 'For established institutions', features: ['Up to 1,000 students', '100 instructors', 'Advanced analytics', 'API access', 'Custom branding', 'Priority support'], highlighted: true },
  { name: 'Enterprise', price: '$499', period: '/month', description: 'For large-scale operations', features: ['Unlimited students', 'Unlimited instructors', 'Dedicated account manager', 'SLA guarantee', 'Full API access', 'Custom integrations', '24/7 support'], highlighted: false },
];

const carouselItems = [
  { title: 'Smart Learning Dashboard', description: 'Track every aspect of student progress with AI-driven insights and real-time analytics.', image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&q=80' },
  { title: 'Interactive Course Builder', description: 'Create engaging courses with multimedia content, quizzes, and collaborative assignments.', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80' },
  { title: 'AI-Powered Assistance', description: 'Give every student a personal AI tutor that adapts to their learning style and pace.', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80' },
  { title: 'Institutional Management', description: 'Manage multiple campuses, departments, and programs from a single unified platform.', image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80' },
];

const testimonials = [
  { name: 'Dr. Sarah Chen', role: 'Dean of Digital Learning', institution: 'Pacific University', content: 'Academix transformed how we deliver online education. The multi-tenant architecture lets each department maintain its unique identity while we manage everything centrally.' },
  { name: 'Prof. Michael Torres', role: 'Department Head', institution: 'Global Tech Institute', content: 'The AI tutor feature is a game-changer. Our students get personalized help 24/7, and our instructors can focus on what matters most — teaching.' },
  { name: 'Lisa Nakamura', role: 'CTO', institution: 'EduBridge Academy', content: 'We evaluated dozens of LMS platforms. Academix was the only one that truly understood multi-tenancy at scale. The analytics alone are worth it.' },
];

const Landing = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-dark-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-dark-900 flex items-center justify-center">
              <HiOutlineAcademicCap className="w-6 h-6 text-primary-300" />
            </div>
            <span className="text-2xl font-bold text-dark-900">Academix</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-dark-500 hover:text-dark-900 transition-colors font-medium">Features</a>
            <a href="#pricing" className="text-dark-500 hover:text-dark-900 transition-colors font-medium">Pricing</a>
            <a href="#testimonials" className="text-dark-500 hover:text-dark-900 transition-colors font-medium">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-dark-600 hover:text-dark-900 font-semibold transition-colors px-4 py-2">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1920&q=80" alt="Education" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-dark-900/90 via-dark-900/80 to-primary-400/40" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-32 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block px-4 py-2 rounded-full bg-primary-300/20 text-primary-200 text-sm font-semibold mb-8 border border-primary-300/30">
              Next-Generation Education Platform
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Transform Education<br /><span className="text-primary-300">with Academix</span>
            </h1>
            <p className="text-xl text-dark-300 max-w-3xl mx-auto mb-10 leading-relaxed">
              A multi-tenant SaaS platform that empowers educational institutions to manage courses, students, and instructors — all powered by AI and built for the modern learning experience.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                Get Started Free <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn-outline border-white/30 text-white hover:bg-white/10 hover:border-white/50 text-lg px-8 py-4">Learn More</a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[{ value: '500+', label: 'Institutions' }, { value: '100K+', label: 'Students' }, { value: '10K+', label: 'Courses' }, { value: '99.9%', label: 'Uptime' }].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white">{stat.value}</div>
                <div className="text-dark-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-dark-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">Features</span>
            <h2 className="text-4xl font-bold text-dark-900 mt-3 mb-4">Everything You Need to Succeed</h2>
            <p className="text-dark-500 text-lg max-w-2xl mx-auto">Built for modern educational institutions with enterprise-grade features and intuitive design.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-8 hover:border-primary-200">
                <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center mb-5">
                  <feature.icon className="w-7 h-7 text-primary-400" />
                </div>
                <h3 className="text-xl font-bold text-dark-900 mb-3">{feature.title}</h3>
                <p className="text-dark-500 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Carousel */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">Platform</span>
            <h2 className="text-4xl font-bold text-dark-900 mt-3 mb-4">See Academix in Action</h2>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl bg-dark-900 shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.div key={currentSlide} initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.5 }} className="flex flex-col md:flex-row">
                  <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-center">
                    <h3 className="text-3xl font-bold text-white mb-4">{carouselItems[currentSlide].title}</h3>
                    <p className="text-dark-300 text-lg leading-relaxed">{carouselItems[currentSlide].description}</p>
                  </div>
                  <div className="md:w-1/2">
                    <img src={carouselItems[currentSlide].image} alt={carouselItems[currentSlide].title} className="w-full h-64 md:h-96 object-cover" />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-center gap-4 mt-8">
              <button onClick={prevSlide} className="w-12 h-12 rounded-full border-2 border-dark-200 flex items-center justify-center hover:border-primary-300 hover:text-primary-400 transition-colors">
                <HiOutlineChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex gap-2">
                {carouselItems.map((_, i) => (
                  <button key={i} onClick={() => setCurrentSlide(i)} className={`w-3 h-3 rounded-full transition-all duration-300 ${i === currentSlide ? 'bg-primary-300 w-8' : 'bg-dark-200'}`} />
                ))}
              </div>
              <button onClick={nextSlide} className="w-12 h-12 rounded-full border-2 border-dark-200 flex items-center justify-center hover:border-primary-300 hover:text-primary-400 transition-colors">
                <HiOutlineChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-dark-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">Pricing</span>
            <h2 className="text-4xl font-bold text-dark-900 mt-3 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-dark-500 text-lg">Choose the plan that fits your institution's needs</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan, i) => (
              <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`rounded-2xl p-8 ${plan.highlighted ? 'bg-dark-900 text-white ring-4 ring-primary-300 scale-105' : 'bg-white border border-dark-100'}`}>
                {plan.highlighted && <span className="inline-block px-3 py-1 bg-primary-300 text-white text-xs font-semibold rounded-full mb-4">Most Popular</span>}
                <h3 className={`text-xl font-bold ${plan.highlighted ? 'text-white' : 'text-dark-900'}`}>{plan.name}</h3>
                <div className="mt-4 mb-2">
                  <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-dark-900'}`}>{plan.price}</span>
                  <span className={plan.highlighted ? 'text-dark-300' : 'text-dark-400'}>{plan.period}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-dark-300' : 'text-dark-500'}`}>{plan.description}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <HiOutlineCheck className={`w-5 h-5 flex-shrink-0 ${plan.highlighted ? 'text-primary-300' : 'text-primary-400'}`} />
                      <span className={`text-sm ${plan.highlighted ? 'text-dark-200' : 'text-dark-600'}`}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/register" className={`block text-center py-3 px-6 rounded-xl font-semibold transition-all ${plan.highlighted ? 'bg-primary-300 text-white hover:bg-primary-400' : 'bg-dark-900 text-white hover:bg-dark-800'}`}>
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="text-4xl font-bold text-dark-900 mt-3 mb-4">Trusted by Educators Worldwide</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-8">
                <p className="text-dark-600 mb-6 leading-relaxed italic">"{t.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-500 font-bold">{t.name[0]}{t.name.split(' ')[1][0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-dark-900">{t.name}</p>
                    <p className="text-sm text-dark-400">{t.role}, {t.institution}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-dark-900">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Transform Your Institution?</h2>
          <p className="text-dark-300 text-lg mb-10">Join hundreds of educational institutions already using Academix to deliver exceptional learning experiences.</p>
          <Link to="/register" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2">
            Start Free Today <HiOutlineArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-950 text-dark-400 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-dark-800 flex items-center justify-center">
                  <HiOutlineAcademicCap className="w-6 h-6 text-primary-300" />
                </div>
                <span className="text-xl font-bold text-white">Academix</span>
              </div>
              <p className="text-sm leading-relaxed">The modern multi-tenant education platform built for institutions of all sizes.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-dark-800 text-center text-sm">
            <p>&copy; 2026 Academix. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
