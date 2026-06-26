import React, { useState } from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { User, Mail, Phone, Building, MessageSquare, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function LeadForm({ onLeadSubmitted }) {
  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    requirement: '',
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [statusMessage, setStatusMessage] = useState('');

  // Input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Form validation
  const validateForm = () => {
    const tempErrors = {};
    if (!formData.fullName.trim()) tempErrors.fullName = 'Full Name is required';
    
    // Email pattern validation
    if (!formData.email.trim()) {
      tempErrors.email = 'Email Address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'Please enter a valid email address';
    }
    
    // Phone pattern validation (basic check)
    if (!formData.phone.trim()) {
      tempErrors.phone = 'Phone Number is required';
    } else if (!/^[+]?[0-9\s-]{7,15}$/.test(formData.phone.trim())) {
      tempErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.requirement.trim()) tempErrors.requirement = 'Requirement / Message is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Handle EmailJS email dispatch
  const sendEmailNotification = async (name, email, requirement) => {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    // Check if configuration exists
    if (serviceId && templateId && publicKey && serviceId !== 'your_emailjs_service_id_here') {
      try {
        const templateParams = {
          to_name: name,
          to_email: email,
          name: name,
          requirement: requirement,
        };
        await emailjs.send(serviceId, templateId, templateParams, publicKey);
        console.log('Automated personalized email sent successfully via EmailJS!');
      } catch (err) {
        console.error('EmailJS dispatch failed:', err);
      }
    } else {
      console.log(
        '%c[EmailJS Demo Mode]%c EmailJS credentials not set. Here is the email that would have been sent:\n' +
        `To: ${name} <${email}>\n` +
        `Message: Hi ${name},\n\n` +
        `Thank you for contacting us. We received your requirement:\n` +
        `"${requirement}"\n\n` +
        `Our team will contact you shortly.\n\n` +
        `Regards,\nTeam`,
        'color: #8b5cf6; font-weight: bold;',
        'color: inherit;'
      );
    }
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setSubmitStatus(null);
    setStatusMessage('');

    try {
      if (isFirebaseConfigured && db) {
        // Save to Firebase Firestore
        const leadsCollection = collection(db, 'leads');
        await addDoc(leadsCollection, {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          company: formData.company.trim(),
          requirement: formData.requirement.trim(),
          createdAt: serverTimestamp(),
        });
      } else {
        // Fallback: LocalStorage mock mode
        const mockLead = {
          id: 'mock_' + Date.now(),
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          company: formData.company.trim(),
          requirement: formData.requirement.trim(),
          createdAt: { seconds: Math.floor(Date.now() / 1000) }, // Mock Firebase Timestamp object
        };

        const existingLeads = JSON.parse(localStorage.getItem('mock_leads') || '[]');
        existingLeads.unshift(mockLead);
        localStorage.setItem('mock_leads', JSON.stringify(existingLeads));
        
        // Trigger a custom event to notify real-time listeners in mock mode
        window.dispatchEvent(new Event('mock-leads-updated'));
        console.log('Saved lead to localStorage fallback.');
      }

      // Send automated personalized email
      await sendEmailNotification(
        formData.fullName.trim(),
        formData.email.trim(),
        formData.requirement.trim()
      );

      // Reset form states
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        company: '',
        requirement: '',
      });
      setSubmitStatus('success');
      setStatusMessage('Thank you! Your lead has been successfully submitted.');
      
      // Callback if parent wants to toggle view
      if (onLeadSubmitted) {
        setTimeout(() => {
          onLeadSubmitted();
        }, 1500);
      }
    } catch (err) {
      console.error('Lead submission failed:', err);
      setSubmitStatus('error');
      setStatusMessage('Submission failed. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="glass-card rounded-2xl p-8 border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Top Decorative bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-brand-500" />
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2 text-center">Get in Touch</h2>
          <p className="text-slate-400 text-sm text-center">
            Submit your information below, and our team will contact you shortly.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-6 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
            <AlertCircle className="text-amber-400 shrink-0 mt-0.5" size={16} />
            <div className="text-xs text-amber-300">
              <strong className="font-semibold">Demo Mode:</strong> Firebase is not configured. Submissions will be saved to your local browser storage.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <User size={18} />
              </div>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="John Doe"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors ${
                  errors.fullName ? 'border-rose-500/80 bg-rose-500/5' : 'border-slate-800'
                }`}
              />
            </div>
            {errors.fullName && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> {errors.fullName}</p>}
          </div>

          {/* Email Address */}
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Email Address <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail size={18} />
              </div>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="john@example.com"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors ${
                  errors.email ? 'border-rose-500/80 bg-rose-500/5' : 'border-slate-800'
                }`}
              />
            </div>
            {errors.email && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> {errors.email}</p>}
          </div>

          {/* Phone Number */}
          <div>
            <label htmlFor="phone" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Phone Number <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Phone size={18} />
              </div>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="+1 (555) 019-2834"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors ${
                  errors.phone ? 'border-rose-500/80 bg-rose-500/5' : 'border-slate-800'
                }`}
              />
            </div>
            {errors.phone && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> {errors.phone}</p>}
          </div>

          {/* Company Name */}
          <div>
            <label htmlFor="company" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Company Name <span className="text-slate-500 text-[10px] lowercase italic">(optional)</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Building size={18} />
              </div>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Acme Corp"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Requirement / Message */}
          <div>
            <label htmlFor="requirement" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Requirement / Message <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute top-3 left-3.5 text-slate-500 pointer-events-none">
                <MessageSquare size={18} />
              </div>
              <textarea
                id="requirement"
                name="requirement"
                rows={4}
                value={formData.requirement}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="What project or services are you looking for?"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors resize-none ${
                  errors.requirement ? 'border-rose-500/80 bg-rose-500/5' : 'border-slate-800'
                }`}
              />
            </div>
            {errors.requirement && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle size={12} /> {errors.requirement}</p>}
          </div>

          {/* Messages */}
          {submitStatus === 'success' && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-300 text-sm">
              <CheckCircle className="text-emerald-400 shrink-0" size={18} />
              <span>{statusMessage}</span>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-300 text-sm">
              <AlertCircle className="text-rose-400 shrink-0" size={18} />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-indigo-800 disabled:to-violet-800 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20 flex justify-center items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/50"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Submitting Lead...</span>
              </>
            ) : (
              <span>Submit Request</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
