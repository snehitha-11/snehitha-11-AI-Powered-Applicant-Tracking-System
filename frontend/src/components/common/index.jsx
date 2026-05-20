import { motion } from 'framer-motion';
import { FiLoader, FiX } from 'react-icons/fi';
import HeroHandshake from './HeroHandshake';

export { HeroHandshake };

export function Button({ children, variant = 'primary', size = 'md', loading, disabled, icon, className = '', ...props }) {
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-blue-50 text-blue-800 border border-blue-100 hover:bg-blue-100 focus:ring-blue-200",
    white: "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 focus:ring-blue-500",
    danger: "bg-red-50 text-red-700 border border-red-100 hover:bg-red-100 focus:ring-red-500",
    ghost: "bg-transparent text-slate-600 hover:bg-blue-50 hover:text-blue-700",
    applied: "bg-emerald-50 text-emerald-800 border border-emerald-100 cursor-default",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <motion.button
      whileTap={!disabled && !loading && variant !== 'applied' ? { scale: 0.98 } : {}}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading || variant === 'applied'}
      {...props}
    >
      {loading ? (
        <FiLoader className="animate-spin mr-2" />
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      {children}
    </motion.button>
  );
}

export function Input({ label, error, icon, className = '', ...props }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="block text-sm font-bold text-slate-800 ml-0.5">{label}</label>}
      <div className="relative group">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
            {icon}
          </div>
        )}
        <input
          className={`block w-full rounded-xl border ${error ? 'border-red-200 bg-red-50/30 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200 bg-white focus:ring-blue-500/10 focus:border-blue-500'} ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition-all outline-none shadow-sm`}
          {...props}
        />
      </div>
      {error && <p className="text-sm text-red-700 font-bold ml-0.5">{error}</p>}
    </div>
  );
}

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      className={`bg-white rounded-2xl border border-slate-100 p-6 ${hover ? 'hover:border-blue-200 hover:shadow-md transition-all cursor-pointer' : 'shadow-sm'} ${className}`}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function Badge({ children, variant = 'default' }) {
  const variants = {
    default: "bg-slate-200 text-slate-900",
    success: "bg-emerald-100 text-emerald-950",
    warning: "bg-amber-100 text-amber-950",
    error: "bg-red-100 text-red-950",
    primary: "bg-blue-100 text-blue-950",
  };

  return (
    <span className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${variants[variant]}`}>
      {children}
    </span>
  );
}

export function SkillTag({ children, className = '', removable, onRemove }) {
  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 transition-colors ${className}`}>
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-1.5 inline-flex items-center justify-center h-4 w-4 rounded-full hover:bg-blue-200 transition-colors"
        >
          <FiX className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

export function Loader({ size = 'md', text }) {
  const sizes = { sm: "h-5 w-5", md: "h-8 w-8", lg: "h-12 w-12" };
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4">
      <FiLoader className={`${sizes[size]} animate-spin text-blue-600`} />
      {text && <p className="text-base font-bold text-slate-700 tracking-widest uppercase">{text}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center p-16 bg-blue-50/30 rounded-3xl border border-blue-100 border-dashed">
      {icon && <div className="text-blue-400 mb-6">{icon}</div>}
      <h3 className="text-2xl font-black text-slate-900 mb-2">{title}</h3>
      <p className="text-base text-slate-700 font-medium text-center max-w-md mb-10 leading-relaxed">{description}</p>
      {action}
    </div>
  );
}

export function ScoreCircle({ score, size = 72 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#2563eb' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#f1f5f9" strokeWidth="6" />
        <motion.circle
          cx={size/2}
          cy={size/2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-base font-black text-slate-900">{Math.round(score)}%</span>
      </div>
    </div>
  );
}

export function Select({ label, error, options = [], className = '', ...props }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="block text-sm font-bold text-slate-800 ml-0.5">{label}</label>}
      <div className="relative">
        <select
          className={`block w-full rounded-xl border ${error ? 'border-red-200 bg-red-50/30 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200 bg-white focus:ring-blue-500/10 focus:border-blue-500'} px-4 py-3 text-sm text-slate-900 transition-all outline-none shadow-sm appearance-none cursor-pointer`}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs text-red-600 font-medium ml-0.5">{error}</p>}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-8 text-center sm:block sm:p-0">
        <motion.div
          className="fixed inset-0 transition-opacity bg-slate-900/10 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <motion.div
          className="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full border border-slate-100"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
              <FiX className="h-5 w-5" />
            </button>
          </div>
          <div className="px-8 py-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
