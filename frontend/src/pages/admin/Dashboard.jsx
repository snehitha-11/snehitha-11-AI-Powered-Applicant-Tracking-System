import { useState, useEffect } from 'react';
import { Card, Loader, Badge } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiUsers, FiBriefcase, FiFileText, FiActivity, FiArrowUpRight, FiClock } from 'react-icons/fi';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => { 
        setStats(res.data.stats); 
        setRecentApps(res.data.recentApplications || []); 
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><Loader text="Syncing system metrics..." /></DashboardLayout>;

  const statCards = [
    { label: 'Platform Users', value: stats?.totalUsers || 0, icon: <FiUsers className="text-blue-500" /> },
    { label: 'Active Listings', value: stats?.totalJobs || 0, icon: <FiBriefcase className="text-indigo-500" /> },
    { label: 'Applications', value: stats?.totalApplications || 0, icon: <FiActivity className="text-emerald-500" /> },
    { label: 'Parsed Resumes', value: stats?.totalResumes || 0, icon: <FiFileText className="text-amber-500" /> },
  ];

  return (
    <DashboardLayout>
      <div className="mb-10 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50" />
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Intelligence</h1>
        <p className="text-slate-500 mt-2 font-medium text-lg">Platform-wide metrics and performance indicators.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, i) => (
          <Card key={i} className="flex items-center space-x-5 border-slate-50 hover:border-blue-100 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-sm">
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <Card>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-8 flex items-center">
               <FiActivity className="mr-2 text-blue-500" /> User Distribution
            </h3>
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-700">Candidates</span>
                  <span className="text-sm font-bold text-slate-900">{stats?.totalCandidates || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-1000 shadow-sm" 
                    style={{ width: `${stats?.totalUsers > 0 ? (stats?.totalCandidates / stats?.totalUsers) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-700">Recruiters</span>
                  <span className="text-sm font-bold text-slate-900">{stats?.totalRecruiters || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-1000 shadow-sm" 
                    style={{ width: `${stats?.totalUsers > 0 ? (stats?.totalRecruiters / stats?.totalUsers) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-100 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Open Roles</p>
                <p className="text-2xl font-black text-slate-900">{stats?.openJobs || 0}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-1">Match Rate</p>
                <p className="text-2xl font-black text-blue-600">74%</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <Card className="p-0 overflow-hidden border-slate-100 shadow-sm">
            <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
               <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center">
                <FiClock className="mr-2.5 text-blue-500" /> Recent Platform Activity
              </h3>
              <Badge variant="primary">Real-time</Badge>
            </div>
            
            {recentApps.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                  <FiActivity size={32} />
                </div>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No platform activity recorded yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recentApps.slice(0, 5).map(app => (
                  <div key={app.id} className="flex items-center justify-between p-8 hover:bg-blue-50/30 transition-colors group">
                    <div className="flex items-center space-x-5">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center text-blue-600 font-black text-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                        {app.user?.fullName?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900">
                          <span className="text-blue-600">{app.user?.fullName}</span>
                          <span className="text-slate-600 font-medium ml-1.5">applied for</span>
                        </p>
                        <p className="text-xs text-slate-800 font-bold uppercase tracking-wider mt-0.5">{app.job?.title} <span className="text-slate-400 mx-1">/</span> {app.job?.company}</p>
                      </div>
                    </div>
                    <div className="text-right flex items-center space-x-4">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">{new Date(app.appliedAt).toLocaleDateString()}</span>
                      <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
                        <FiArrowUpRight />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
