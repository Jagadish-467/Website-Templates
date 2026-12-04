import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: 'writer' | 'privacy' | 'terms' | 'contact';
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, type }) => {
  const [writerName, setWriterName] = useState('');
  const [writerEmail, setWriterEmail] = useState('');
  const [writerPublication, setWriterPublication] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleWriterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-lg liquid-glass bg-neutral-950/95 border border-white/20 rounded-2xl p-6 sm:p-8 text-white shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-neutral-400 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-xl sm:text-2xl font-medium tracking-tight mb-4">
            {title}
          </h3>

          {type === 'writer' && (
            <div>
              {submitted ? (
                <div className="py-8 text-center flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center mb-4">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                  <h4 className="text-lg font-medium text-white mb-2">
                    Application Received
                  </h4>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-xs">
                    We review writer portfolios on a rolling weekly basis. Keep an eye on your inbox for publication access.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 bg-white text-black rounded-lg px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleWriterSubmit} className="space-y-4">
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                    Mindloop gives thoughtful writers distribution into intelligent conversational search and a direct, paid newsletter audience.
                  </p>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1.5 font-medium">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={writerName}
                      onChange={(e) => setWriterName(e.target.value)}
                      placeholder="e.g. Elena Rostova"
                      className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1.5 font-medium">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={writerEmail}
                      onChange={(e) => setWriterEmail(e.target.value)}
                      placeholder="writer@publication.com"
                      className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1.5 font-medium">
                      Topic or Publication URL
                    </label>
                    <input
                      type="text"
                      required
                      value={writerPublication}
                      onChange={(e) => setWriterPublication(e.target.value)}
                      placeholder="Substack URL, personal site, or domain topic"
                      className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40"
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-white text-black font-semibold text-xs uppercase tracking-wider rounded-lg py-3 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Apply For Creator Access
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {type === 'privacy' && (
            <div className="space-y-4 text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              <p>
                At Mindloop, we believe privacy is the prerequisite for authentic thinking. We collect only what is strictly required to deliver newsletters to your inbox and connect with the writers you subscribe to.
              </p>
              <h4 className="text-white font-medium text-base pt-2">Data Protection</h4>
              <p>
                We do not sell subscriber reading habits, reading intervals, or personal contacts to ad exchanges. Our monetisation rests on direct subscriptions and creator support.
              </p>
              <h4 className="text-white font-medium text-base pt-2">Your Rights</h4>
              <p>
                You may request complete export or deletion of your reading archive and subscription credentials at any time by contacting privacy@mindloop.org.
              </p>
            </div>
          )}

          {type === 'terms' && (
            <div className="space-y-4 text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
              <p>
                By accessing Mindloop, you agree to engage in civil discourse, respect creative copyright, and refrain from abusive automation or content scraping.
              </p>
              <h4 className="text-white font-medium text-base pt-2">Creator Ownership</h4>
              <p>
                Writers own 100% of their intellectual property, subscriber lists, and editorial archives. You may export your list at any time in portable formats.
              </p>
              <h4 className="text-white font-medium text-base pt-2">Service Availability</h4>
              <p>
                We strive for 99.9% uptime across all reader delivery channels, web archives, and automated RSS/AI synthesis indexing endpoints.
              </p>
            </div>
          )}

          {type === 'contact' && (
            <div>
              {contactSubmitted ? (
                <div className="py-8 text-center flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center mb-4">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                  <h4 className="text-lg font-medium text-white mb-2">
                    Message Dispatched
                  </h4>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-xs">
                    Our team reviews reader and publisher inquiries within 24 business hours.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 bg-white text-black rounded-lg px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-neutral-200"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                    Have inquiries regarding publication syndication, editorial partnerships, or technical support? Drop us a note.
                  </p>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-neutral-400 mb-1.5 font-medium">
                      Your Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Write your question or request here..."
                      className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/40 resize-none"
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-white text-black font-semibold text-xs uppercase tracking-wider rounded-lg py-3 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
