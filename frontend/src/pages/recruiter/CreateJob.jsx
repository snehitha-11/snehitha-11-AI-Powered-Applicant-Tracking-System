import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Input, Select, SkillTag } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiBriefcase, FiAlignLeft, FiLayers } from 'react-icons/fi';

export default function CreateJob() {
  const [form, setForm] = useState({
    title: '', description: '', company: '', location: '', employmentType: 'full-time',
    minExperience: 0, maxExperience: 10, salaryRange: '', skillsInput: '',
  });
  const [skills, setSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/jobs/skills').then(res => setAllSkills(res.data.skills || [])).catch(() => {});
  }, []);

  const update = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const addSkill = () => {
    const name = form.skillsInput.trim();
    if (name && !skills.some(s => s.toLowerCase() === name.toLowerCase())) {
      setSkills([...skills, name]);
      setForm(p => ({ ...p, skillsInput: '' }));
    }
  };

  const removeSkill = (s) => setSkills(skills.filter(sk => sk !== s));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.company) { toast.error('Fill required fields'); return; }
    setLoading(true);
    try {
      await api.post('/jobs', {
        title: form.title, description: form.description, company: form.company,
        location: form.location, employmentType: form.employmentType,
        minExperience: parseInt(form.minExperience), maxExperience: parseInt(form.maxExperience),
        salaryRange: form.salaryRange, skills: skills.map(s => ({ name: s, isRequired: true })),
      });
      toast.success('Job posted successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create job');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout>
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Create Job Post</h1>
        <p className="text-gray-500 mt-1 text-lg font-medium">Define your requirements and find top talent.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-none shadow-sm rounded-[2.5rem]">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Job Title" placeholder="e.g. Senior Software Engineer" value={form.title} onChange={update('title')} required />
                <Input label="Company Name" placeholder="e.g. TechFlow Systems" value={form.company} onChange={update('company')} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Location" placeholder="e.g. San Francisco, CA" value={form.location} onChange={update('location')} />
                <Select 
                  label="Employment Type" 
                  value={form.employmentType} 
                  onChange={update('employmentType')}
                  options={[
                    { label: 'Full Time', value: 'full-time' },
                    { label: 'Part Time', value: 'part-time' },
                    { label: 'Contract', value: 'contract' },
                    { label: 'Remote', value: 'remote' }
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input label="Min Exp (Years)" type="number" value={form.minExperience} onChange={update('minExperience')} />
                <Input label="Max Exp (Years)" type="number" value={form.maxExperience} onChange={update('maxExperience')} />
                <Input label="Salary" placeholder="e.g. 10 - 15 LPA" value={form.salaryRange} onChange={update('salaryRange')} />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Job Description</label>
                <textarea 
                  className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-3xl p-6 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-gray-700 min-h-[200px]"
                  placeholder="Describe the role, responsibilities, and team culture..."
                  value={form.description} 
                  onChange={update('description')}
                />
              </div>

              <div className="pt-6 border-t border-gray-50 flex justify-end">
                 <Button type="submit" loading={loading} className="px-12">Publish Position</Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-sm rounded-3xl">
            <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center">
              <FiLayers className="mr-2 text-indigo-600" /> Target Skills
            </h3>
            <div className="space-y-4">
              <div className="relative group">
                <input 
                  className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-2xl pl-5 pr-14 py-3.5 text-gray-900 placeholder-gray-400 transition-all font-bold text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  placeholder="Add a skill..." 
                  value={form.skillsInput}
                  onChange={update('skillsInput')} 
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} 
                />
                <button 
                  type="button" 
                  onClick={addSkill}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                >
                  <FiPlus />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {skills.map(s => (
                  <SkillTag key={s} removable onRemove={() => removeSkill(s)}>
                    {s}
                  </SkillTag>
                ))}
              </div>

              {allSkills.length > 0 && (
                <div className="pt-6">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Trending Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {allSkills.slice(0, 12).map(s => (
                      <button 
                        key={s.id} 
                        type="button" 
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${skills.includes(s.name) ? 'bg-indigo-600 text-white scale-95 opacity-50' : 'bg-white border border-gray-100 text-gray-500 hover:border-indigo-500 hover:text-indigo-600 shadow-sm'}`}
                        onClick={() => !skills.includes(s.name) && setSkills([...skills, s.name])}
                      >
                        + {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <div className="bg-indigo-50 p-8 rounded-[2.5rem] border border-indigo-100">
            <h3 className="text-lg font-black text-indigo-900 mb-4 flex items-center">
              <FiAlignLeft className="mr-2" /> Hiring Tip
            </h3>
            <p className="text-sm text-indigo-900/60 font-medium leading-relaxed">
              Adding specific <b>technical skills</b> helps our AI better match your job with the right candidates.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
