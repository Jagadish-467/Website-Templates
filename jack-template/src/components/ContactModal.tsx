import React, { useState, useEffect } from 'react';
import { X, Mail, Check, Send, Sparkles, Clock, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: '3D Modeling & Rendering',
    budget: '$5k - $10k',
    message: '',
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('jack@3dcreator.studio');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      // Keep state visible so user sees confirmed
    }, 500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative w-full max-w-2xl bg-[#111111] border border-[#D7E2EA]/20 rounded-3xl p-6 sm:p-8 md:p-10 text-[#D7E2EA] shadow-2xl z-10 my-auto"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full text-[#D7E2EA]/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest text-[#BBCCD7]/70 font-mono">
                Initiate Collaboration
              </span>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white mt-1">
                Let&apos;s Create Together
              </h2>
              <p className="text-sm text-[#D7E2EA]/70 mt-2 font-light">
                Available for select 3D direction, motion design, and high-end visual production.
              </p>
            </div>

            {/* Quick Email & Meta Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 mb-8 text-xs">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#BBCCD7]" />
                <div>
                  <div className="text-white font-medium">Response Time</div>
                  <div className="text-[#D7E2EA]/60">&lt; 24 Hours</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#BBCCD7]" />
                <div>
                  <div className="text-white font-medium">Location</div>
                  <div className="text-[#D7E2EA]/60">Worldwide / Remote</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BBCCD7]" />
                <div>
                  <div className="text-white font-medium">Status</div>
                  <div className="text-[#BBCCD7]">Booking Q1 / Q2</div>
                </div>
              </div>
            </div>

            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold uppercase text-white">Message Transmitted</h3>
                <p className="text-sm text-[#D7E2EA]/70 max-w-md mx-auto">
                  Thank you, {formData.name || 'there'}! Your brief has been received. Jack will get back to you shortly at {formData.email || 'your email'}.
                </p>
                <div className="pt-4">
                  <button
                    onClick={onClose}
                    className="px-8 py-3 rounded-full border border-white/20 text-white hover:bg-white/10 uppercase tracking-widest text-xs font-medium"
                  >
                    Back to Portfolio
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/80 mb-1.5 font-medium">
                      Your Name
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Alex Morgan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#BBCCD7] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/80 mb-1.5 font-medium">
                      Email Address
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="alex@studio.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#BBCCD7] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/80 mb-1.5 font-medium">
                      Service Scope
                    </label>
                    <select
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#BBCCD7] transition-colors"
                    >
                      <option value="3D Modeling & Rendering">3D Modeling & Rendering</option>
                      <option value="Motion Design & Animation">Motion Design & Animation</option>
                      <option value="Brand Visual Identity">Brand Visual Identity</option>
                      <option value="Full Creative Web Direction">Full Creative Web Direction</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/80 mb-1.5 font-medium">
                      Estimated Budget
                    </label>
                    <select
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#BBCCD7] transition-colors"
                    >
                      <option value="$3k - $5k">$3,000 - $5,000</option>
                      <option value="$5k - $10k">$5,000 - $10,000</option>
                      <option value="$10k - $25k">$10,000 - $25,000</option>
                      <option value="$25k+">$25,000+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#D7E2EA]/80 mb-1.5 font-medium">
                    Project Details
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell me about your goals, timelines, and deliverables..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#BBCCD7] transition-colors resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex items-center gap-2 text-xs text-[#D7E2EA]/70 hover:text-white transition-colors py-2 px-3 rounded-lg hover:bg-white/5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>jack@3dcreator.studio</span>
                    {copied && <span className="text-emerald-400 font-mono text-[10px]">(copied)</span>}
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full font-medium uppercase tracking-widest text-white transition-all duration-300 hover:scale-105 active:scale-95 px-8 py-3.5 text-xs cursor-pointer"
                    style={{
                      background:
                        'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
                      boxShadow:
                        '0px 4px 4px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
                      outline: '2px solid white',
                      outlineOffset: '-3px',
                    }}
                  >
                    <span>Send Inquiry</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
