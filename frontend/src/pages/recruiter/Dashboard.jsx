import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card, Loader, Badge, Button, EmptyState } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiBriefcase, FiUsers, FiCheckCircle, FiClock, FiPlus, FiChevronRight, FiBarChart2 } from 'react-icons/fi';
import api from '../../services/api';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs')
      .then(res => setJobs(res.data.jobs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><Loader text="Updating recruiter analytics..." /></DashboardLayout>;

  const totalApps = jobs.reduce((sum, j) => sum + (j.applications?.length || 0), 0);
  const openJobs = jobs.filter(j => j.status === 'open').length;

  const stats = [
    { label: 'Active Listings', value: jobs.length, icon: <FiBriefcase />, bg: 'bg-blue-50 text-blue-600' },
    { label: 'Total Applicants', value: totalApps, icon: <FiUsers />, bg: 'bg-emerald-50 text-emerald-600' },
    { label: 'Hiring Target', value: '84%', icon: <FiCheckCircle />, bg: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <DashboardLayout>
      <div className="bg-soft-indigo rounded-[2rem] p-8 md:p-10 mb-10 border border-indigo-100 flex flex-col md:flex-row items-center justify-between overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
           <img src="/ai_data_pattern_1777485982738.png" alt="Pattern" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Hiring Intelligence</h1>
          <p className="text-slate-500 font-medium text-lg mb-6">You have <span className="text-blue-600 font-bold">{openJobs}</span> live job listings receiving applications.</p>
          <Link to="/recruiter/jobs/create">
            <Button icon={<FiPlus />} className="shadow-lg shadow-indigo-100">Post New Role</Button>
          </Link>
        </div>
        <div className="hidden md:block w-48 h-48">
          <img src="/dashboard_welcome_illustration_1777485939364.png" alt="Recruiter" className="w-full h-full object-contain" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {stats.map((stat, i) => (
          <Card key={i} className="flex items-center space-x-5 border-slate-100 hover:border-blue-100 transition-all">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${stat.bg} shadow-sm`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-0 overflow-hidden border-slate-100 shadow-sm">
        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <h3 className="text-base font-bold text-slate-900 flex items-center">
            <FiBarChart2 className="mr-2.5 text-blue-500" /> Current Talent Pipeline
          </h3>
          <Link to="/recruiter/jobs" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center">
            Manage All <FiChevronRight className="ml-1" />
          </Link>
        </div>
        
        {jobs.length === 0 ? (
          <div className="p-16">
            <EmptyState 
              title="No active listings" 
              description="Start your hiring process by creating your first job post." 
              action={<Link to="/recruiter/jobs/create"><Button variant="secondary">Create Job</Button></Link>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest">Listing Title</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest text-center">Talent Pipeline</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {jobs.slice(0, 5).map(job => (
                  <tr key={job.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{job.title}</p>
                      <p className="text-xs text-slate-400 font-medium">{job.company}</p>
                    </td>
                     <td className="px-8 py-6 text-center">
                        <div className="flex flex-col items-center">
                          <div className="flex -space-x-2 mb-2">
                             {[1,2,3].map(i => (
                               <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shadow-sm" />
                             ))}
                          </div>
                          <span className="text-xs font-bold text-slate-700">{job.applications?.length || 0} Applicants</span>
                        </div>
                     </td>
                    <td className="px-8 py-6">
                      <Badge variant={job.status === 'open' ? 'success' : 'default'}>
                        {job.status}
                      </Badge>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Link to={`/recruiter/jobs/${job.id}/applicants`}>
                        <Button variant="ghost" size="sm" className="font-bold text-[10px]">
                          Review Pipeline
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}
