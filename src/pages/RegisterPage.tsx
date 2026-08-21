import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  
  const [settings, setSettings] = useState({
    authBannerImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
    authBannerBadge: 'Secure Enterprise Access',
    authBannerTitle1: 'Manage your business with',
    authBannerTitle2: 'confidence.',
    authBannerSubtitle: 'Login to access your centralized dashboard, monitor analytics in real-time, and grow your online empire seamlessly.',
    authBannerStat1Value: '99.9%',
    authBannerStat1Label: 'Uptime Guarantee',
    authBannerStat2Value: '24/7',
    authBannerStat2Label: 'Expert Support',
  });

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.text().then(t => t ? JSON.parse(t) : {}))
      .then(data => {
        if (Object.keys(data).length > 0) {
          setSettings(prev => ({ ...prev, ...data }));
        }
      })
      .catch(err => console.error("Could not load settings", err));
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.name, email: data.email, password: data.password }),
      });
      
      const result = await response.text().then(t => t ? JSON.parse(t) : {});
      
      if (!response.ok) {
        throw new Error(result.error || 'Registration failed');
      }

      // After successful registration, route them to login
      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow flex w-full">
      {/* Left Side - Image/Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden min-h-[700px]">
        <div className="absolute inset-0 z-0">
          <img 
            src={settings.authBannerImage} 
            alt="Collaboration" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-blue-900/80 to-slate-900/90"></div>
          
          {/* Decorative Elements */}
          <div className="absolute w-[500px] h-[500px] -top-32 -left-32 bg-indigo-500 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
          <div className="absolute w-[400px] h-[400px] -bottom-32 -right-32 bg-blue-500 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
        </div>
        
        <div className="relative z-10 flex flex-col justify-center p-16 h-full w-full max-w-2xl mx-auto">
          <div className="mb-10">
            {settings.authBannerBadge && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-indigo-200 text-sm font-semibold mb-6 backdrop-blur-md shadow-lg">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                {settings.authBannerBadge}
              </div>
            )}
            <h1 className="text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
              {settings.authBannerTitle1} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-blue-400">{settings.authBannerTitle2}</span>
            </h1>
            <p className="text-lg lg:text-xl text-slate-300 leading-relaxed font-medium">
              {settings.authBannerSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-8">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 p-5 rounded-2xl">
              <div className="text-3xl font-bold text-white mb-1">{settings.authBannerStat1Value}</div>
              <div className="text-indigo-200 text-sm font-medium">{settings.authBannerStat1Label}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 p-5 rounded-2xl">
              <div className="text-3xl font-bold text-white mb-1">{settings.authBannerStat2Value}</div>
              <div className="text-indigo-200 text-sm font-medium">{settings.authBannerStat2Label}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white relative z-10 py-12">
        <div className="max-w-md w-full">
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">Create an account</h2>
            <p className="text-slate-500 text-lg">Enter your details to get started.</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <div className="bg-red-50/80 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 backdrop-blur-sm animate-fade-in-up">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <User className="h-5 w-5" />
                  </div>
                  <input
                    id="name"
                    type="text"
                    className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all hover:bg-white"
                    placeholder="John Doe"
                    {...register('name')}
                  />
                </div>
                {errors.name && <p className="mt-2 text-sm text-red-500 font-medium flex items-center gap-1.5"><span className="w-1 h-1 bg-red-500 rounded-full"></span> {errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all hover:bg-white"
                    placeholder="name@company.com"
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="mt-2 text-sm text-red-500 font-medium flex items-center gap-1.5"><span className="w-1 h-1 bg-red-500 rounded-full"></span> {errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="block w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all hover:bg-white"
                    placeholder="••••••••"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && <p className="mt-2 text-sm text-red-500 font-medium flex items-center gap-1.5"><span className="w-1 h-1 bg-red-500 rounded-full"></span> {errors.password.message}</p>}
              </div>
              
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700 mb-2">Confirm Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="block w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all hover:bg-white"
                    placeholder="••••••••"
                    {...register('confirmPassword')}
                  />
                </div>
                {errors.confirmPassword && <p className="mt-2 text-sm text-red-500 font-medium flex items-center gap-1.5"><span className="w-1 h-1 bg-red-500 rounded-full"></span> {errors.confirmPassword.message}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center items-center gap-2 py-4 px-4 mt-2 border border-transparent text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </>
              ) : (
                <>
                  Create account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
            
            <div className="relative mt-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-500 font-medium">Already have an account?</span>
              </div>
            </div>
            
            <div className="mt-6 text-center">
               <Link to="/login" className="inline-flex items-center justify-center w-full py-3.5 px-4 border-2 border-slate-200 text-sm font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all">
                Sign in to your account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
