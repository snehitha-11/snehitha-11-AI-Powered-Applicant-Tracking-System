import { useState, useEffect } from 'react';
import { Card, Button, Input, Badge, SkillTag, Loader, EmptyState, Select, Modal } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiSearch, FiMapPin, FiBriefcase, FiZap, FiFilter, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function JobSearch() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [empType, setEmpType] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (empType) params.employmentType = empType;
      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs || []);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleApply = async (jobId) => {
    setApplying(jobId);
    try {
      const res = await api.post('/applications', { jobId });
      toast.success(`Applied! Match score: ${Math.round(res.data.application.matchScore)}%`);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply');
    } finally { setApplying(null); }
  };

  const handleViewDetails = async (job) => {
    try {
      const res = await api.get(`/jobs/${job.id}`);
      setSelectedJob(res.data);
    } catch (err) {
      toast.error('Failed to load job details');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Discover Opportunities</h1>
        <p className="text-zinc-500 mt-1">Find the best roles matching your AI profile.</p>
      </div>

      <Card className="mb-10 p-4 sticky top-[80px] z-20 bg-white/90 backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input 
              placeholder="Search by title, company..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              icon={<FiSearch size={16} />}
            />
          </div>
          <div className="lg:w-48">
            <Input 
              placeholder="Location..." 
              value={location} 
              onChange={e => setLocation(e.target.value)} 
              icon={<FiMapPin size={16} />}
            />
          </div>
          <div className="lg:w-48">
            <Select 
              value={empType} 
              onChange={e => setEmpType(e.target.value)}
              options={[
                { label: 'All Types', value: '' },
                { label: 'Full Time', value: 'full-time' },
                { label: 'Part Time', value: 'part-time' },
                { label: 'Contract', value: 'contract' }
              ]}
            />
          </div>
          <Button onClick={fetchJobs} icon={<FiZap />} className="px-8">
            Search
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="py-20"><Loader text="Scanning opportunities..." /></div>
      ) : jobs.length === 0 ? (
        <EmptyState 
          icon={<FiSearch size={32} />} 
          title="No jobs found" 
          description="Try adjusting your filters or keywords." 
          action={<Button variant="secondary" size="sm" onClick={() => {setSearch(''); setLocation(''); setEmpType(''); fetchJobs();}}>Reset Search</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.map(job => {
            const hasApplied = job.applications && job.applications.length > 0;
            return (
              <Card key={job.id} className="flex flex-col h-full hover:border-zinc-300 transition-colors">
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <button 
                        onClick={() => handleViewDetails(job)}
                        className="text-lg font-bold text-zinc-900 hover:text-indigo-600 transition-colors leading-tight text-left"
                      >
                        {job.title}
                      </button>
                      <p className="text-sm font-semibold text-indigo-600 mt-1">{job.company}</p>
                    </div>
                    <Badge variant={job.status === 'open' ? 'success' : 'default'}>{job.status}</Badge>
                  </div>

                  <div className="flex flex-wrap gap-y-2 gap-x-4 mb-4 text-xs font-medium text-zinc-500">
                    <div className="flex items-center"><FiMapPin className="mr-1.5" /> {job.location || 'Remote'}</div>
                    <div className="flex items-center"><FiBriefcase className="mr-1.5" /> {job.employmentType}</div>
                    <div className="flex items-center"><FaRupeeSign className="mr-1.5 text-zinc-400" /> {job.salaryRange ? (job.salaryRange.toLowerCase().includes('lpa') ? job.salaryRange : `${job.salaryRange} LPA`) : 'Competitive'}</div>
                  </div>

                  <p className="text-zinc-600 text-xs leading-relaxed line-clamp-2 mb-6">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {job.jobSkills?.filter(js => js.skill).slice(0, 4).map(js => (
                      <SkillTag key={js.id} className="text-[10px] py-0.5">
                        {js.skill.name}
                      </SkillTag>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Posted {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                  <Button 
                    onClick={() => handleApply(job.id)} 
                    loading={applying === job.id} 
                    variant={hasApplied ? 'applied' : 'primary'}
                    disabled={hasApplied}
                    size="sm"
                    className="px-6"
                  >
                    {hasApplied ? 'Applied' : 'Quick Apply'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal 
        isOpen={!!selectedJob} 
        onClose={() => setSelectedJob(null)} 
        title="Job Details"
      >
        {selectedJob && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 mb-2">{selectedJob.title}</h2>
              <div className="flex items-center text-indigo-600 font-semibold mb-4">
                <FiBriefcase className="mr-2" />
                {selectedJob.company}
              </div>
              
              {selectedJob.recruiter && (
                <div className="bg-zinc-50 rounded-lg p-4 mb-6">
                  <h4 className="text-sm font-semibold text-zinc-900 mb-2">Posted by</h4>
                  <p className="text-sm text-zinc-600">{selectedJob.recruiter.fullName}</p>
                  <p className="text-xs text-zinc-500">{selectedJob.recruiter.email}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center text-sm text-zinc-600">
                  <FiMapPin className="mr-2" />
                  {selectedJob.location || 'Remote'}
                </div>
                <div className="flex items-center text-sm text-zinc-600">
                  <FiBriefcase className="mr-2" />
                  {selectedJob.employmentType}
                </div>
                <div className="flex items-center text-sm text-zinc-600">
                  <FiDollarSign className="mr-2" />
                  {selectedJob.salaryRange || 'Competitive'}
                </div>
                <div className="flex items-center text-sm text-zinc-600">
                  <FiCalendar className="mr-2" />
                  Posted {new Date(selectedJob.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-zinc-900 mb-3">Job Description</h3>
              <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">{selectedJob.description}</p>
            </div>

            {selectedJob.jobSkills && selectedJob.jobSkills.filter(js => js.skill).length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.jobSkills.filter(js => js.skill).map(js => (
                    <SkillTag key={js.id}>{js.skill.name}</SkillTag>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-zinc-100 flex justify-end">
              <Button 
                onClick={() => handleApply(selectedJob.id)} 
                loading={applying === selectedJob.id} 
                variant={selectedJob.applications && selectedJob.applications.length > 0 ? 'applied' : 'primary'}
                disabled={selectedJob.applications && selectedJob.applications.length > 0}
              >
                {selectedJob.applications && selectedJob.applications.length > 0 ? 'Applied' : 'Apply Now'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
