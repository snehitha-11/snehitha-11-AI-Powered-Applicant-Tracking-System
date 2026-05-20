import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Button, Loader, Badge, EmptyState } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiBriefcase, FiEdit, FiTrash2, FiUsers, FiPlus, FiChevronRight, FiClock, FiMapPin } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function JobManager() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchJobs = () => {
    setLoading(true);
    api.get('/jobs').then(res => setJobs(res.data.jobs || [])).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleDelete = async (jobId) => {
    try {
      // Optimistically remove from UI for instant feedback
      setJobs(currentJobs => currentJobs.filter(job => job.id !== jobId));
      
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      // Revert if it fails
      fetchJobs();
      toast.error(err.response?.data?.error || 'Failed to delete job. Check console.');
    }
  };

  if (loading) return <DashboardLayout><Loader text="Syncing job listings..." size="lg" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Active Listings</h1>
          <p className="text-gray-500 mt-1 text-lg font-medium">You have <span className="text-indigo-600 font-bold">{jobs.length}</span> published positions.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link to="/recruiter/jobs/create">
            <Button icon={<FiPlus />}>Publish New Job</Button>
          </Link>
        </div>
      </div>

      {jobs.length === 0 ? (
        <EmptyState 
          icon={<FiBriefcase size={40} />} 
          title="Your recruitment list is empty" 
          description="Start your hiring process by posting your first job opportunity." 
          action={<Link to="/recruiter/jobs/create"><Button variant="secondary">Create Job Post</Button></Link>} 
        />
      ) : (
        <div className="space-y-6">
          {jobs.map(job => (
            <Card key={job.id} className="group relative flex flex-col md:flex-row md:items-center justify-between p-0 border-none shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden bg-white rounded-[2rem]">
              <div className="p-8 flex-1">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors leading-tight mb-2">{job.title}</h3>
                    <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                      <span className="flex items-center"><FiMapPin className="mr-1.5 text-indigo-500" /> {job.location || 'Remote'}</span>
                      <span className="flex items-center"><FiBriefcase className="mr-1.5 text-indigo-500" /> {job.employmentType}</span>
                      <span className="flex items-center"><FiClock className="mr-1.5 text-indigo-500" /> {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Badge variant={job.status === 'open' ? 'success' : 'default'}>{job.status}</Badge>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600 shadow-sm">
                        {i}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{job.applications?.length || 0} Total Applicants</span>
                </div>
              </div>

              <div className="bg-gray-50/50 p-8 border-t md:border-t-0 md:border-l border-gray-100 flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 min-w-[240px] items-center justify-center">
                <Link to={`/recruiter/jobs/${job.id}/applicants`} className="w-full">
                  <Button variant="secondary" className="w-full text-[10px]" size="sm" icon={<FiUsers />}>
                    View Candidates
                  </Button>
                </Link>
                <button 
                  type="button"
                  className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm flex-shrink-0 z-20 relative cursor-pointer"
                  onClick={(e) => { 
                    e.preventDefault(); 
                    e.stopPropagation(); 
                    handleDelete(job.id); 
                  }}
                  title="Delete Job"
                >
                  <FiTrash2 size={20} className="pointer-events-none" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
