import { useState, useEffect } from 'react';
import { Card, Loader, Badge, ScoreCircle, SkillTag, EmptyState, Button } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiBriefcase, FiChevronDown, FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/applications/me')
      .then(res => setApplications(res.data.applications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><Loader text="Loading your history..." size="lg" /></DashboardLayout>;

  const statusVariant = { pending: 'default', reviewed: 'primary', shortlisted: 'success', rejected: 'error' };

  return (
    <DashboardLayout>
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Applications</h1>
        <p className="text-gray-500 mt-2 text-lg font-medium tracking-wide uppercase text-sm">
          Tracking <span className="text-indigo-600 font-bold">{applications.length}</span> active submissions
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState 
          icon={<FiBriefcase size={40} />} 
          title="No applications yet" 
          description="It looks like you haven't applied to any jobs yet. Your journey starts here!" 
          action={<Button onClick={() => window.location.href = '/candidate/jobs'}>Explore Jobs</Button>}
        />
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <Card 
              key={app.id} 
              className={`border-none shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden p-0 ${expanded === app.id ? 'ring-2 ring-indigo-500/20' : ''}`}
              onClick={() => setExpanded(expanded === app.id ? null : app.id)}
            >
              <div className="px-6 py-5 flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <ScoreCircle score={app.matchScore || 0} size={56} />
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{app.job?.title}</h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1 font-medium">
                      <span>{app.job?.company}</span>
                      {app.job?.location && (
                        <>
                          <span className="mx-2 text-gray-300">•</span>
                          <span>{app.job.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-8">
                  <div className="hidden md:flex flex-col items-end">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                    <Badge variant={statusVariant[app.status]}>{app.status}</Badge>
                  </div>
                  <div className="hidden sm:flex flex-col items-end">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Applied On</p>
                    <p className="text-sm font-bold text-gray-700">{new Date(app.appliedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                  <FiChevronDown className={`text-gray-400 transition-transform duration-300 ${expanded === app.id ? 'rotate-180' : ''}`} size={24} />
                </div>
              </div>

              <AnimatePresence>
                {expanded === app.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-50 bg-gray-50/30 overflow-hidden"
                  >
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        {app.missingSkills?.length > 0 && (
                          <div>
                            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center">
                              <FiAlertCircle className="mr-2 text-red-500" /> Skills to Improve
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {app.missingSkills.map(s => <SkillTag key={s} className="bg-red-50 text-red-700 border-red-100">{s}</SkillTag>)}
                            </div>
                          </div>
                        )}
                        
                        <div>
                          <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center">
                            <FiCheckCircle className="mr-2 text-emerald-500" /> Match Logic
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {app.job?.jobSkills?.map(js => {
                              const isMissing = app.missingSkills?.includes(js.skill?.name);
                              return (
                                <SkillTag key={js.id} className={isMissing ? 'opacity-40 grayscale' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}>
                                  {js.skill?.name}
                                </SkillTag>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {app.recommendations?.length > 0 && (
                          <div className="bg-white p-5 rounded-xl border border-indigo-50 shadow-sm">
                            <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center">
                              <FiInfo className="mr-2" /> AI Recommendations
                            </h4>
                            <ul className="space-y-3">
                              {app.recommendations.map((r, i) => (
                                <li key={i} className="flex items-start text-sm text-gray-600 leading-relaxed">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 mr-3 flex-shrink-0" />
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="px-6 py-4 bg-gray-50/50 flex justify-end">
                       <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); /* View Job Details Logic */ }}>View Job Details</Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
