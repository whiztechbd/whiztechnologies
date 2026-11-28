import { useState, useEffect } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Loader2,
  Clock,
  MessageCircle,
  Copy,
  Check,
  CheckCircle2,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

const TOPIC_PRESETS = [
  'E-Commerce SaaS',
  'Custom Software',
  'POS & Hardware',
  'General Inquiry',
];

function isSafeHttpUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function ContactPage() {
  const [settings, setSettings] = useState<any>({
    contactEmail: 'whiztechbd@gmail.com',
    contactPhone: '+880 1878 044243',
    contactAddress: 'Gulshan 2, Dhaka, Bangladesh',
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{ name: string; email: string } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json().catch(() => ({})))
      .then((data) => {
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setSettings((prev: any) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleCopyEmail = async () => {
    if (!settings?.contactEmail) return;
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      setCopiedEmail(true);
      toast.success('Email address copied');
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error('Could not copy email');
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim()) errors.message = 'Please enter your message';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to send message');
      }

      toast.success('Message sent successfully');
      setSubmittedInfo({ name: formData.name.trim(), email: formData.email.trim() });
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappDigits = settings.contactPhone?.replace(/[^0-9]/g, '') || '8801878044243';

  return (
    <div className="bg-slate-50 min-h-screen pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: settings.contactPageTitle || 'Contact Us' }]} />

      {/* Architectural Dark Header */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-16">
          <div className="max-w-2xl">
            <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-blue-400 uppercase mb-2 sm:mb-3">
              Contact Whiz Technologies
            </p>
            <h1
              className="font-extrabold tracking-tight text-white leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(1.65rem, 3.5vw, 3.125rem)' }}
            >
              {settings.contactPageTitle || 'Talk to Our Dhaka Engineering Team'}
            </h1>
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              {settings.contactPageSubtitle ||
                'Have questions about e-commerce plans, custom software, or POS deployment? Reach out directly or send us a message below.'}
            </p>
          </div>

          {/* Mobile Above-the-Fold 1-Tap Actions */}
          <div className="grid grid-cols-3 gap-2 mt-5 pt-5 border-t border-slate-800/80 lg:hidden">
            <a
              href={`tel:${(settings.contactPhone || '+8801878044243').replace(/\s+/g, '')}`}
              className="min-h-[44px] px-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-800"
            >
              <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>Call Now</span>
            </a>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-emerald-600/30"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>
            <a
              href="#contact-form"
              className="min-h-[44px] px-2 rounded-xl bg-blue-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-blue-500"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Message</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main 12-Column Contact Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-10 md:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left Panel (Desktop) / Second Panel (Mobile): Direct Contact Channels */}
          <aside className="order-2 lg:order-1 lg:col-span-5 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8">
            <h2 className="text-base sm:text-lg font-bold text-slate-950">Direct Channels</h2>
            <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-slate-500">
              Typical response within 2 business hours during office hours.
            </p>

            <div className="mt-6 divide-y divide-slate-100">
              {settings.contactEmail && (
                <div className="py-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500">Email</div>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-sm font-semibold text-slate-950 hover:text-blue-600 transition-colors break-all"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="h-9 sm:h-8 px-3 sm:px-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-950 hover:border-slate-300 inline-flex items-center gap-1 shrink-0 transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {settings.contactPhone && (
                <div className="py-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500">Phone</div>
                      <a
                        href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                        className="text-sm font-semibold text-slate-950 hover:text-blue-600 transition-colors tabular-nums"
                      >
                        {settings.contactPhone}
                      </a>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 sm:h-8 px-3 sm:px-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 text-xs font-semibold text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              )}

              {settings.contactAddress && (
                <div className="py-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">Office Address</div>
                    <p className="text-sm font-semibold text-slate-950 leading-snug">
                      {settings.contactAddress}
                    </p>
                  </div>
                </div>
              )}

              <div className="py-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Business Hours</div>
                  <p className="text-sm font-semibold text-slate-950 tabular-nums">
                    Sat – Thu · 10:00 AM – 7:00 PM BST
                  </p>
                </div>
              </div>
            </div>

            {(settings.facebookUrl || settings.twitterUrl || settings.linkedinUrl) && (
              <div className="mt-4 pt-5 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500 mb-3">Social Channels</div>
                <div className="flex items-center gap-2.5">
                  {isSafeHttpUrl(settings.facebookUrl) && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="h-11 w-11 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                      </svg>
                    </a>
                  )}
                  {isSafeHttpUrl(settings.twitterUrl) && (
                    <a
                      href={settings.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter"
                      className="h-11 w-11 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                      </svg>
                    </a>
                  )}
                  {isSafeHttpUrl(settings.linkedinUrl) && (
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="h-11 w-11 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-950 hover:border-slate-300 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            )}
          </aside>

          {/* Right Panel (Desktop) / First Panel (Mobile): Message Form or Confirmation */}
          <div
            id="contact-form"
            className="order-1 lg:order-2 lg:col-span-7 bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 p-4 sm:p-8 scroll-mt-20"
          >
            {submittedInfo ? (
              <div className="py-10 text-center max-w-md mx-auto">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-950">Message Received</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Thank you, <strong className="text-slate-900">{submittedInfo.name}</strong>. Our team will reply to{' '}
                  <strong className="text-slate-900">{submittedInfo.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedInfo(null)}
                  className="mt-6 h-10 px-5 rounded-xl bg-slate-950 hover:bg-blue-600 text-white text-xs font-semibold transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-slate-100">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-950">Send a Message</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Select a topic or write directly about your project requirements.
                    </p>
                  </div>
                </div>

                {/* Interactive Topic Filter Buttons */}
                <div className="mt-4 sm:mt-5 mb-5 sm:mb-6">
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
                    {TOPIC_PRESETS.map((topic) => {
                      const selected = formData.subject === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              subject: selected ? '' : topic,
                            }))
                          }
                          className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors text-center ${
                            selected
                              ? 'bg-white text-slate-950 shadow-xs'
                              : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="Tariqul Islam"
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="you@company.com"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 tabular-nums focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="+880 1XXX XXXXXX"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none"
                        placeholder="How can we help?"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={5}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors outline-none resize-y"
                      placeholder="Tell us about your project, timeline, or question..."
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-4">
                    <p className="text-xs text-slate-500 hidden sm:block">
                      Direct inquiry sent to our engineering support queue.
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-12 sm:h-11 px-6 bg-slate-950 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 w-full sm:w-auto shrink-0"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Google Maps Embed */}
        {isSafeHttpUrl(settings.contactGoogleMapsUrl) && (
          <div className="mt-6 sm:mt-8 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/80 h-[260px] sm:h-[380px] bg-white">
            <iframe
              src={settings.contactGoogleMapsUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Whiz Technologies Office Location"
            />
          </div>
        )}
      </div>
    </div>
  );
}
