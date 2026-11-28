import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, ArrowRight, Monitor, ShoppingCart, LayoutTemplate, Code, TrendingUp, MoreHorizontal, ArrowLeft, Rocket, Calculator } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function CustomOrderPage() {
  const location = useLocation();
  const prefill = (location.state as {
    projectType?: string;
    budgetRange?: string;
    requirements?: string;
  } | null) || null;

  const [step, setStep] = useState(prefill?.projectType && prefill?.requirements ? 2 : 1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      projectType: prefill?.projectType || '',
      budgetRange: prefill?.budgetRange || '',
      requirements: prefill?.requirements || '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
    },
  });
  const { t } = useTranslation();

  useEffect(() => {
    if (prefill?.projectType) setValue('projectType', prefill.projectType);
    if (prefill?.budgetRange) setValue('budgetRange', prefill.budgetRange);
    if (prefill?.requirements) setValue('requirements', prefill.requirements);
  }, [prefill, setValue]);
  
  const projectType = watch('projectType');

  const getProjectIcon = (type: string) => {
    switch (type) {
      case 'Website Development': return <Monitor className="w-8 h-8 mb-3 text-blue-500 group-hover:scale-110 transition-transform" />;
      case 'E-commerce Website': return <ShoppingCart className="w-8 h-8 mb-3 text-pink-500 group-hover:scale-110 transition-transform" />;
      case 'Web Application': return <LayoutTemplate className="w-8 h-8 mb-3 text-purple-500 group-hover:scale-110 transition-transform" />;
      case 'Custom Software': return <Code className="w-8 h-8 mb-3 text-indigo-500 group-hover:scale-110 transition-transform" />;
      case 'Digital Marketing': return <TrendingUp className="w-8 h-8 mb-3 text-green-500 group-hover:scale-110 transition-transform" />;
      default: return <MoreHorizontal className="w-8 h-8 mb-3 text-slate-500 group-hover:scale-110 transition-transform" />;
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const res = await fetch('/api/custom-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Submission failed');
      setIsSubmitted(true);
      toast.success('Request submitted successfully!');
    } catch (error) {
      toast.error('Failed to submit request. Please try again.');
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full bg-white p-12 rounded-3xl shadow-lg border border-slate-100 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-green-500"></div>
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-70"></div>
            <CheckCircle2 className="h-12 w-12 text-green-500 relative z-10" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">{t('customOrder.requestReceived')}</h2>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            {t('customOrder.requestDesc')}
          </p>
          <Link to="/" className="inline-block bg-blue-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-blue-700 hover:shadow-md hover:-translate-y-1 transition-all">
            {t('customOrder.returnHome')}
          </Link>
        </div>
      </div>
    );
  }

  const projectTypesList = [
    'Website Development', 'E-commerce Website', 'Web Application', 'Custom Software', 'Digital Marketing', 'Other'
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Dynamic Header */}
      <div className="bg-slate-900 text-white py-16 md:py-20 px-4 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           <div className="absolute w-96 h-96 -top-48 -right-48 bg-blue-500 rounded-full blur-[100px]"></div>
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Rocket className="w-12 h-12 text-blue-400 mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">{t('customOrder.title')}</h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">{t('customOrder.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 relative z-20 -mt-20">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-12">
          {/* Progress Indicator */}
          <div className="flex items-center justify-between mb-12 relative max-w-2xl mx-auto px-4">
            <div className="absolute left-4 right-4 top-1/2 h-1 bg-slate-100 -z-10 -translate-y-1/2 rounded-full"></div>
            <div className="absolute left-4 top-1/2 h-1 bg-blue-600 -z-10 -translate-y-1/2 transition-all duration-500 ease-out rounded-full" style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : 'calc(100% - 32px)' }}></div>
            
            {[1, 2, 3].map((num) => (
              <div key={num} className={`w-12 h-12 rounded-full flex flex-col items-center justify-center font-bold border-[3px] text-sm transition-all duration-300 ${step >= num ? 'bg-blue-600 border-white text-white shadow-lg shadow-blue-200' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                {num}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1: Project Type */}
            {step === 1 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">{t('customOrder.step1')}</h2>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {projectTypesList.map(type => (
                    <label key={type} className={`group relative border-2 rounded-2xl p-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${projectType === type ? 'border-blue-600 bg-blue-50/50 shadow-md shadow-blue-100' : 'border-slate-200 hover:border-blue-300 bg-white'}`}>
                      <input type="radio" value={type} {...register('projectType', { required: true })} className="sr-only" />
                      <div className="flex flex-col items-center text-center">
                        {getProjectIcon(type)}
                        <span className={`font-bold text-sm md:text-base ${projectType === type ? 'text-blue-900' : 'text-slate-700'}`}>
                          {t(`customOrder.projectTypes.${type}`)}
                        </span>
                      </div>
                      {projectType === type && (
                        <div className="absolute top-3 right-3">
                          <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        </div>
                      )}
                    </label>
                  ))}
                </div>
                {errors.projectType && <p className="text-red-500 text-sm text-center font-medium animate-pulse">Please select a project type to continue.</p>}
                
                <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button type="button" onClick={() => { if(projectType) setStep(2) }} className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-2 hover:bg-blue-700 hover:shadow-lg transition-all disabled:opacity-50 disabled:hover:shadow-none disabled:hover:-translate-y-0">
                    {t('customOrder.nextStep')} <ArrowRight className="h-5 w-5" />
                  </button>
                  <Link
                    to="/estimator"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 px-4 py-3 transition-colors"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Estimate Project Cost First</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Step 2: Details & Budget */}
            {step === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">{t('customOrder.step2')}</h2>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">{t('customOrder.budgetLabel')}</label>
                    <select {...register('budgetRange')} className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none font-medium text-slate-700 appearance-none bg-white">
                      <option value="">{t('customOrder.budgetSelect')}</option>
                      <option value="Under 10,000">Under ৳10,000</option>
                      <option value="10,000 - 25,000">৳10,000 - ৳25,000</option>
                      <option value="25,000 - 50,000">৳25,000 - ৳50,000</option>
                      <option value="50,000 - 100,000">৳50,000 - ৳100,000</option>
                      <option value="100,000+">৳100,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">{t('customOrder.detailsLabel')}</label>
                    <textarea {...register('requirements', { required: true })} rows={6} placeholder={t('customOrder.detailsPlaceholder')} className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none font-medium resize-none"></textarea>
                    {errors.requirements && <p className="text-red-500 text-sm mt-2 font-medium">Please provide some details about your project.</p>}
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-between gap-4">
                  <button type="button" onClick={() => setStep(1)} className="px-8 py-4 border-2 border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex justify-center items-center gap-2">
                    <ArrowLeft className="w-5 h-5" /> {t('customOrder.back')}
                  </button>
                  <button type="button" onClick={() => { if(watch('requirements')) setStep(3) }} className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-blue-700 hover:shadow-lg transition-all">
                    {t('customOrder.nextStep')} <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Contact Info */}
            {step === 3 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">{t('customOrder.step3')}</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">{t('customOrder.nameLabel')}</label>
                    <input type="text" {...register('customerName', { required: true })} className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">{t('customOrder.emailLabel')}</label>
                    <input type="email" {...register('customerEmail', { required: true })} className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none font-medium" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-3">{t('customOrder.phoneLabel')}</label>
                    <input type="tel" {...register('customerPhone')} className="w-full px-5 py-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none font-medium" />
                  </div>
                </div>
                
                <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-between gap-4">
                  <button type="button" onClick={() => setStep(2)} className="px-8 py-4 border-2 border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex justify-center items-center gap-2">
                    <ArrowLeft className="w-5 h-5" /> {t('customOrder.back')}
                  </button>
                  <button type="submit" className="bg-green-600 text-white px-10 py-4 rounded-xl font-extrabold flex justify-center items-center gap-2 hover:bg-green-700 hover:shadow-lg hover:shadow-green-200 transition-all">
                    {t('customOrder.submit')} <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
