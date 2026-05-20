import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Loader, Badge, ScoreCircle, Button, EmptyState } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiUsers, FiArrowLeft, FiExternalLink } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './Recruiter.css';

export default function Applicants() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    api.get(`/jobs/${jobId}/applicants`)
      .then(res => { setJob(res.data.job); setApplications(res.data.applications || []); })
      .catch(() => toast.error('Failed to load applicants'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [jobId]);

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <DashboardLayout><Loader text="Loading applicants..." /></DashboardLayout>;

  const statusVariant = { pending: 'default', reviewed: 'info', shortlisted: 'success', rejected: 'danger' };

  return (
    <DashboardLayout>
      <Link to="/recruiter/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', marginBottom: 16, color: 'var(--text-secondary)' }}>
        <FiArrowLeft /> Back to Jobs
      </Link>

      <div className="page-header">
        <h1>{job?.title || 'Job'} - Applicants</h1>
        <p>{job?.company} • {applications.length} applicant{applications.length !== 1 ? 's' : ''}</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState icon={<FiUsers />} title="No applicants yet" description="Applications will appear here as candidates apply." />
      ) : (
        <div className="applicants-list">
          {applications.map(app => (
            <Card key={app.id} className="applicant-card">
              <div className="applicant-row">
                <div className="applicant-avatar">{app.user?.fullName?.charAt(0)?.toUpperCase()}</div>
                <div className="applicant-info">
                  <h3>{app.user?.fullName}</h3>
                  <p>{app.user?.email} {app.user?.location ? `• ${app.user.location}` : ''}</p>
                </div>
                <ScoreCircle score={app.matchScore || 0} size={56} />
                <div className="applicant-actions">
                  <Badge variant={statusVariant[app.status]}>{app.status}</Badge>
                  <div className="status-actions">
                    {app.status !== 'shortlisted' && (
                      <Button size="sm" variant="outline" onClick={() => updateStatus(app.id, 'shortlisted')}>Shortlist</Button>
                    )}
                    {app.status !== 'rejected' && (
                      <Button size="sm" variant="ghost" onClick={() => updateStatus(app.id, 'rejected')}>Reject</Button>
                    )}
                    {app.resume?.filePath && (
                      <Button 
                        size="sm" 
                        variant="white" 
                        icon={<FiExternalLink />}
                        onClick={() => window.open(`http://localhost:5000/uploads/${app.resume.filePath.split(/[/\\]/).pop()}`)}
                      >
                        View Resume
                      </Button>
                    )}
                    {app.status === 'pending' && (
                      <Button size="sm" variant="secondary" onClick={() => updateStatus(app.id, 'reviewed')}>Mark Reviewed</Button>
                    )}
                  </div>
                </div>
              </div>
              {app.missingSkills?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Missing Skills: </span>
                  {app.missingSkills.map(s => (
                    <span key={s} className="skill-tag skill-tag-danger" style={{ marginRight: 4 }}>{s}</span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
