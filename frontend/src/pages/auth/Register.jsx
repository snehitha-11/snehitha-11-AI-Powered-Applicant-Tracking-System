import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Select } from '../../components/common';
import { FiMail, FiLock, FiUser, FiCheck, FiX, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'candidate'
  });
  const [loading, setLoading] = useState(false);
  const [passwordFocus, setPasswordFocus] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordCriteria = [
    { label: '8-12 characters', regex: /^.{8,12}$/ },
    { label: 'One uppercase letter', regex: /[A-Z]/ },
    { label: 'One lowercase letter', regex: /[a-z]/ },
    { label: 'One number', regex: /[0-9]/ },
    { label: 'One special character (@$!%*?&)', regex: /[@$!%*?&]/ },
  ];

  const checkCriteria = (regex) => regex.test(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all criteria
    const allValid = passwordCriteria.every(c => checkCriteria(c.regex));
    if (!allValid) {
      toast.error('Please meet all password requirements');
      return;
    }

    setLoading(true);
    try {
      const user = await register(formData);
      toast.success(`Welcome to ResumeAI, ${user.fullName}!`);
      const routes = { admin: '/admin/dashboard', recruiter: '/recruiter/dashboard', candidate: '/candidate/dashboard' };
      navigate(routes[user.role] || '/candidate/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 py-12">
      <motion.div 
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
      >
        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-4">
              RI
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900">Create Account</h1>
            <p className="text-gray-500 mt-2">Join the premium AI career platform</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input 
              label="Full Name" 
              placeholder="John Doe" 
              value={formData.fullName}
              onChange={e => setFormData({ ...formData, fullName: e.target.value })} 
              icon={<FiUser />} 
              required
            />
            
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="you@example.com" 
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
              icon={<FiMail />} 
              required
            />

            <Select 
              label="Join as" 
              options={[
                { label: 'Candidate (Looking for jobs)', value: 'candidate' },
                { label: 'Recruiter (Hiring talent)', value: 'recruiter' }
              ]}
              value={formData.role}
              onChange={e => setFormData({ ...formData, role: e.target.value })}
            />
            
            <div className="relative">
              <Input 
                label="Password" 
                type="password" 
                placeholder="••••••••" 
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })} 
                onFocus={() => setPasswordFocus(true)}
                icon={<FiLock />} 
                required
              />
              
              <AnimatePresence>
                {passwordFocus && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden"
                  >
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password Requirements</p>
                    <ul className="space-y-1.5">
                      {passwordCriteria.map((c, i) => {
                        const isValid = checkCriteria(c.regex);
                        return (
                          <li key={i} className={`flex items-center text-sm transition-colors ${isValid ? 'text-emerald-600' : 'text-gray-400'}`}>
                            {isValid ? <FiCheck className="mr-2" /> : <FiX className="mr-2" />}
                            {c.label}
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button 
              type="submit" 
              loading={loading} 
              className="w-full py-3 mt-4"
              icon={<FiArrowRight />}
            >
              Get Started
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-600">
              Already have an account? {' '}
              <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
