import { useState, useEffect, useRef } from 'react';
import { Card, Button, Loader, SkillTag, EmptyState, Badge } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiUpload, FiFileText, FiBriefcase, FiBookOpen, FiAward, FiExternalLink } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function ResumeView() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const fetchResume = () => {
    api.get('/resumes/me')
      .then(res => setResume(res.data.resume))
      .catch(() => setResume(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchResume(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { toast.error('Only PDF files are allowed'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return; }

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);

    try {
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(res.data.resume);
      toast.success('Resume analyzed!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to upload');
    } finally { setUploading(false); }
  };

  if (loading) return <DashboardLayout><Loader text="Analyzing profile..." /></DashboardLayout>;

  const skills = resume?.resumeSkills?.map(rs => rs.skill?.name).filter(Boolean) || [];

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Professional Profile</h1>
          <p className="text-zinc-500 mt-1">AI-extracted highlights from your background.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-2">
          <input type="file" ref={fileRef} accept=".pdf" onChange={handleUpload} hidden />
          <Button 
            variant="secondary" 
            size="sm"
            icon={<FiUpload />} 
            onClick={() => fileRef.current?.click()}
            loading={uploading}
          >
            {resume ? 'Update PDF' : 'Upload PDF'}
          </Button>
          {resume && (
            <Button variant="primary" size="sm" icon={<FiExternalLink />} onClick={() => window.open(`http://localhost:5000/uploads/${resume.filePath.split(/[/\\]/).pop()}`)}>
              View Document
            </Button>
          )}
        </div>
      </div>

      {!resume && !uploading ? (
        <EmptyState 
          icon={<FiFileText size={32} />} 
          title="Profile incomplete" 
          description="Upload your latest resume to activate AI matching features."
          action={<Button onClick={() => fileRef.current?.click()}>Upload Resume</Button>}
        />
      ) : uploading ? (
        <Card className="py-20 flex flex-col items-center justify-center border-dashed border-2 border-zinc-100 bg-zinc-50/30">
          <Loader text="AI is reading your document..." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-zinc-50 rounded-xl flex items-center justify-center mx-auto mb-4 border border-zinc-100 text-zinc-400">
                  <FiFileText size={24} />
                </div>
                <h3 className="font-bold text-zinc-900 line-clamp-1">{resume.fileName}</h3>
                <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Candidate Index: {resume.id.toString().substring(0, 8)}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-50 pt-8">
                <div className="text-center">
                  <p className="text-xl font-bold text-zinc-900">{resume.yearsOfExperience}+</p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Years Exp</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-zinc-900">{skills.length}</p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Skills</p>
                </div>
              </div>
            </Card>

            <Card>
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-6">Identified Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {skills.map(s => <SkillTag key={s}>{s}</SkillTag>)}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <Card>
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Summary</h4>
              <p className="text-zinc-600 text-sm leading-relaxed italic">
                "{resume.summary || 'Summary not available.'}"
              </p>
            </Card>

            <Card>
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-8">Career Timeline</h4>
              <div className="space-y-10 relative ml-2 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-zinc-100">
                {resume.experience?.length > 0 ? resume.experience.map((exp, i) => (
                  <div key={i} className="relative pl-8">
                    <div className="absolute left-[-4px] top-1.5 w-2 h-2 bg-zinc-900 rounded-full border border-white" />
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-zinc-900">{exp.title}</h4>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">{exp.dates}</span>
                    </div>
                    <p className="text-xs text-zinc-500 font-medium whitespace-pre-wrap">{exp.description}</p>
                  </div>
                )) : (
                  <p className="text-zinc-400 text-xs italic pl-8">No experience recorded.</p>
                )}
              </div>
            </Card>

            <Card>
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-8">Education</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resume.education?.length > 0 ? resume.education.map((edu, i) => (
                  <div key={i} className="p-4 rounded-lg bg-zinc-50/50 border border-zinc-100">
                    <h4 className="text-sm font-bold text-zinc-900">{edu.degree}</h4>
                    <p className="text-xs text-zinc-500 mt-0.5">{edu.institution}</p>
                    <div className="flex items-center text-[10px] text-zinc-400 font-bold uppercase mt-3">
                      <FiAward className="mr-1" /> {edu.year}
                    </div>
                  </div>
                )) : (
                  <p className="text-zinc-400 text-xs italic">No education recorded.</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
