import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Card } from '../../components/common';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <img src="/ai_data_pattern_1777485982738.png" alt="Pattern" className="w-full h-full object-cover" />
      </div>
      
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="hidden lg:block p-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
             <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
              Unlock Your <span className="text-blue-600 underline decoration-blue-200">Career Potential</span> with AI.
            </h1>
            <p className="text-slate-500 text-lg mb-10 leading-relaxed font-medium">
              Join thousands of professionals using HireFlow to land their dream jobs through intelligent matching and resume optimization.
            </p>
            <div className="w-full h-80 relative rounded-3xl overflow-hidden shadow-2xl shadow-blue-100/50">
              <img src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&q=80&w=1000" alt="Professional Handshake" className="w-full h-full object-cover" />
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-10 md:p-12 border-slate-100 shadow-2xl shadow-blue-100/50 rounded-[2.5rem]">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-blue-200 mx-auto mb-6">
                H
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Sign In</h2>
              <p className="text-slate-500 font-medium">Access your professional dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<FiMail />}
                required
              />
              <div className="space-y-1">
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<FiLock />}
                  required
                />
                <div className="text-right">
                  <Link to="/forgot-password Bird" className="text-xs font-bold text-blue-600 hover:text-blue-700">
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <Button type="submit" loading={loading} className="w-full py-4 text-base" size="lg" icon={<FiArrowRight />}>
                Secure Login
              </Button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-slate-500 font-medium">
                New to HireFlow?{' '}
                <Link to="/register" className="text-blue-600 font-bold hover:underline">
                  Create Account
                </Link>
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
