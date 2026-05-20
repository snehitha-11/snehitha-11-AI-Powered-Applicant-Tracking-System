import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Input } from '../../components/common';
import { FiLock, FiCheck, FiX, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const passwordCriteria = [
    { label: '8-12 characters', regex: /^.{8,12}$/ },
    { label: 'One uppercase letter', regex: /[A-Z]/ },
    { label: 'One lowercase letter', regex: /[a-z]/ },
    { label: 'One number', regex: /[0-9]/ },
    { label: 'One special character (@$!%*?&)', regex: /[@$!%*?&]/ },
  ];

  const checkCriteria = (regex) => regex.test(password);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid reset link');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const allValid = passwordCriteria.every(c => checkCriteria(c.regex));
    if (!allValid) {
      toast.error('Please meet all password requirements');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
      toast.success('Password reset successful!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <motion.div 
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
      >
        <div className="p-8">
          {!success ? (
            <>
              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Reset Password</h1>
              <p className="text-gray-500 mb-8">Set a new, strong password for your account.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <Input 
                    label="New Password" 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={e => setPassword(e.target.value)} 
                    icon={<FiLock />} 
                    required
                  />

                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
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
                  </div>

                  <Input 
                    label="Confirm New Password" 
                    type="password" 
                    placeholder="••••••••" 
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)} 
                    icon={<FiLock />} 
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  loading={loading} 
                  className="w-full py-3"
                >
                  Update Password
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiCheckCircle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Password Updated!</h2>
              <p className="text-gray-500 mb-8">
                Your password has been successfully reset. You can now log in with your new credentials.
              </p>
              <Link to="/login">
                <Button className="w-full" icon={<FiArrowRight />}>
                  Go to Login
                </Button>
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
