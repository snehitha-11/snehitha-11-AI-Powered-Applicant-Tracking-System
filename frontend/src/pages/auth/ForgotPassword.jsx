import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Input } from '../../components/common';
import { FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import api from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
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
          <Link to="/login" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors mb-8">
            <FiArrowLeft className="mr-2" /> Back to login
          </Link>

          {!submitted ? (
            <>
              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Forgot Password</h1>
              <p className="text-gray-500 mb-8">Enter your email address and we'll send you a link to reset your password.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <Input 
                  label="Email Address" 
                  type="email" 
                  placeholder="you@example.com" 
                  value={email}
                  onChange={e => setEmail(e.target.value)} 
                  icon={<FiMail />} 
                  error={error}
                  required
                />

                <Button 
                  type="submit" 
                  loading={loading} 
                  className="w-full py-3"
                >
                  Send Reset Link
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiCheckCircle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h2>
              <p className="text-gray-500 mb-8">
                We've sent a password reset link to <span className="font-semibold text-gray-900">{email}</span>.
              </p>
              <Button variant="secondary" className="w-full" onClick={() => setSubmitted(false)}>
                Didn't get the email? Try again
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
