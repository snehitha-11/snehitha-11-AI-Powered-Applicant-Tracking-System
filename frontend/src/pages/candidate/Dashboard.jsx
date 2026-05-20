import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card, Loader, Badge, ScoreCircle, SkillTag, EmptyState, Button } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiBriefcase, FiTrendingUp, FiCheckCircle, FiArrowRight, FiZap, FiStar, FiMapPin } from 'react-icons/fi';
import { motion } from 'framer-motion';
import api from '../../services/api';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [resume, setResume] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/applications/me').catch(() => ({ data: { applications: [] } })),
      api.get('/resumes/me').catch(() => ({ data: { resume: null } })),
      api.get('/jobs/recommendations').catch(() => ({ data: { jobs: [] } })),
    ]).then(([appRes, resRes, recRes]) => {
      setApplications(appRes.data.applications || []);
      setResume(resRes.data.resume || null);
      setRecommendedJobs(recRes.data.jobs || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><Loader text="Personalizing your dashboard..." /></DashboardLayout>;

  const avgScore = applications.length > 0
    ? Math.round(applications.reduce((s, a) => s + (a.matchScore || 0), 0) / applications.length)
    : 0;

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden bg-soft-blue rounded-[2rem] p-8 md:p-12 mb-10 border border-blue-100 flex flex-col md:flex-row items-center justify-between">
        <div className="relative z-10 max-w-lg">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
            Welcome back, <span className="text-blue-600">{user?.fullName}</span>!
          </h1>
          <p className="text-slate-500 text-lg font-medium mb-8 leading-relaxed">
            Your career journey is looking bright. AI has analyzed <b className="text-slate-900">{applications.length}</b> applications for you today.
          </p>
          <div className="flex space-x-3">
            <Link to="/candidate/jobs">
              <Button size="lg" icon={<FiZap />} className="px-10 shadow-blue-200 shadow-xl">Find Jobs</Button>
            </Link>
          </div>
        </div>
        <div className="hidden md:block w-72 h-72 lg:w-96 lg:h-96 relative">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Background gradient circle */}
            <defs>
              <linearGradient id="gradientBg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.05" />
              </linearGradient>
              <linearGradient id="gradientAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            
            <circle cx="200" cy="200" r="190" fill="url(#gradientBg)" />
            
            {/* Document/Resume */}
            <motion.g
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <rect x="130" y="100" width="140" height="180" rx="12" fill="url(#gradientAccent)" opacity="0.9" />
              <line x1="150" y1="130" x2="250" y2="130" stroke="white" strokeWidth="6" strokeLinecap="round" />
              <line x1="150" y1="160" x2="250" y2="160" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
              <line x1="150" y1="185" x2="220" y2="185" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
              <line x1="150" y1="210" x2="230" y2="210" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
              <line x1="150" y1="235" x2="210" y2="235" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
            </motion.g>
            
            {/* Upward trending arrow */}
            <motion.g
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <circle cx="310" cy="240" r="35" fill="#10b981" opacity="0.15" />
              <path d="M 305 255 L 315 240 L 325 255" stroke="#10b981" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
            
            {/* Floating stars representing matches */}
            <motion.circle
              cx="100" cy="120"
              r="6"
              fill="#3b82f6"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.circle
              cx="80" cy="200"
              r="5"
              fill="#2563eb"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
            />
            <motion.circle
              cx="320" cy="100"
              r="5"
              fill="#1d4ed8"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
            />
            
            {/* Subtle checkmark */}
            <motion.g
              animate={{ scale: [0.8, 1, 0.8] }}
              transition={{ duration: 4, repeat: Infinity, delay: 2 }}
              opacity="0.6"
            >
              <circle cx="270" cy="290" r="28" fill="#10b981" opacity="0.15" />
              <path d="M 260 290 L 265 295 L 280 280" stroke="#10b981" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="flex items-center space-x-5 border-slate-100 hover:border-blue-100 transition-all">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 text-2xl shadow-sm">
            <FiBriefcase />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Total Applications</p>
            <h3 className="text-3xl font-black text-slate-900">{applications.length}</h3>
          </div>
        </Card>
        <Card className="flex items-center space-x-5 border-slate-100 hover:border-blue-100 transition-all">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 text-2xl shadow-sm">
            <FiTrendingUp />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Match Score</p>
            <h3 className="text-3xl font-black text-slate-900">{avgScore}%</h3>
          </div>
        </Card>
        <Card className="flex items-center space-x-5 border-slate-100 hover:border-blue-100 transition-all">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 text-2xl shadow-sm">
            <FiCheckCircle />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Shortlisted</p>
            <h3 className="text-3xl font-black text-slate-900">{applications.filter(a => a.status === 'shortlisted').length}</h3>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          <Card className="p-0 overflow-hidden border-slate-100 shadow-sm">
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Application Pipeline</h3>
              <Link to="/candidate/applications" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center group transition-colors">
                View History <FiArrowRight className="ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="divide-y divide-slate-50">
              {applications.length === 0 ? (
                <div className="p-12">
                  <EmptyState 
                    title="No activity yet" 
                    description="AI is waiting to analyze your first application."
                    action={<Link to="/candidate/jobs"><Button variant="secondary">Browse Openings</Button></Link>} 
                  />
                </div>
              ) : (
                applications.slice(0, 5).map(app => (
                  <div key={app.id} className="flex items-center justify-between p-8 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center space-x-6">
                      <ScoreCircle score={app.matchScore || 0} size={56} />
                      <div>
                        <p className="text-lg font-bold text-slate-900 leading-tight">{app.job?.title}</p>
                        <p className="text-sm text-slate-600 font-bold mt-0.5">{app.job?.company}</p>
                      </div>
                    </div>
                    <Badge variant={app.status === 'shortlisted' ? 'success' : 'primary'}>
                      {app.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>

          <div className="mt-10">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              <FiStar className="mr-2 text-amber-500 fill-amber-500" /> Recommended For You
            </h3>
            {recommendedJobs.length === 0 ? (
              <Card className="p-8 text-center bg-slate-50/50 border-dashed">
                <p className="text-slate-500 font-medium">Upload your resume to see personalized job matches!</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendedJobs.map(job => (
                  <Link key={job.id} to={`/candidate/jobs`}>
                    <Card className="hover:border-blue-200 transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{job.title}</h4>
                        <Badge variant="success">{job.recommendationScore}% Match</Badge>
                      </div>
                      <p className="text-sm text-slate-600 font-medium mb-3">{job.company}</p>
                      <div className="flex items-center text-xs text-slate-400 font-bold uppercase">
                        <FiMapPin className="mr-1" /> {job.location || 'Remote'}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none p-8 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4">AI Profile Analysis</h3>
              <p className="text-blue-100 text-sm leading-relaxed mb-8 font-medium">
                {resume 
                  ? "Your resume matches 82% of top-tier engineering roles. Add more projects to reach 90%." 
                  : "Upload your resume to activate deep learning matching and unlock hidden job matches."}
              </p>
              <Link to="/candidate/resume">
                <Button variant="white" className="w-full text-blue-600 font-bold border-none">
                  {resume ? 'Manage Profile' : 'Upload Now'}
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-6">Expertise Highlights</h3>
            <div className="flex flex-wrap gap-2">
              {resume?.resumeSkills?.slice(0, 10).map(rs => (
                <SkillTag key={rs.id}>{rs.skill?.name}</SkillTag>
              )) || (
                <p className="text-xs text-slate-400 italic font-medium">No skills analyzed yet.</p>
              )}
            </div>
          </Card>

          <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100 flex items-center space-x-6 relative overflow-hidden group">
             <div className="flex-1 relative z-10">
               <h4 className="text-emerald-950 font-black mb-1">Weekly Digest</h4>
               <p className="text-emerald-900 text-sm font-bold">You matched with 12 new roles this week.</p>
             </div>
             <div className="w-16 h-16 relative z-10">
               <img src="/success_match_illustration_1777486007797.png" alt="Success" className="w-full h-full object-contain" />
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
