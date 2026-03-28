import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { motion } from 'framer-motion';
import { HiOutlineAcademicCap, HiOutlineCalendar } from 'react-icons/hi';

const Certificates = () => {
  const { user } = useAuthStore();
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = ['admin', 'super_admin', 'instructor'].includes(user?.role || '');

  useEffect(() => {
    const endpoint = isAdmin ? '/certificates/all' : '/certificates/me';
    api.get(endpoint).then(({ data }) => { setCertificates(data); setLoading(false); }).catch(() => setLoading(false));
  }, [isAdmin]);

  if (loading) return <div className="flex justify-center py-12"><div className="w-12 h-12 border-4 border-primary-200 border-t-primary-400 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-dark-900">Certificates</h1><p className="text-dark-500 mt-1">{isAdmin ? 'All certificates issued by your institution' : 'Your earned certificates of completion'}</p></div>

      {certificates.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {certificates.map((cert, i) => (
            <motion.div key={cert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              {/* Certificate Card */}
              <div className="card overflow-hidden">
                <div className="bg-gradient-to-br from-dark-900 via-dark-800 to-primary-900 p-8 text-center relative">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-primary-300/20 border-2 border-primary-300/50 flex items-center justify-center mx-auto mb-4">
                      <HiOutlineAcademicCap className="w-8 h-8 text-primary-300" />
                    </div>
                    <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest mb-1">Certificate of Completion</p>
                    <h3 className="text-xl font-bold text-white">{cert.course_title}</h3>
                    {isAdmin ? (
                      <p className="text-dark-300 mt-2">{cert.student_first_name} {cert.student_last_name}</p>
                    ) : (
                      <p className="text-dark-300 mt-2">{cert.tenant_name}</p>
                    )}
                    {cert.grade_letter && (
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10">
                        <span className="text-white text-sm font-medium">Grade: {cert.grade_letter} ({cert.grade_value}%)</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-dark-400">
                    <HiOutlineCalendar className="w-4 h-4" />
                    <span>Issued {new Date(cert.issued_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-dark-400">
                    <span className="font-mono">{cert.certificate_number}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <HiOutlineAcademicCap className="w-16 h-16 text-dark-200 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-900 mb-2">No Certificates Yet</h3>
          <p className="text-dark-400 max-w-md mx-auto">
            {isAdmin ? 'Certificates are automatically issued when students complete courses.' : 'Complete a course to earn your certificate of completion!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Certificates;
