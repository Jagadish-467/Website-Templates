import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SearchChangedSection } from './components/SearchChangedSection';
import { MissionSection } from './components/MissionSection';
import { SolutionSection } from './components/SolutionSection';
import { CTASection } from './components/CTASection';
import { Footer } from './components/Footer';
import { Modal } from './components/Modal';

export default function App() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    type: 'writer' | 'privacy' | 'terms' | 'contact';
  }>({
    isOpen: false,
    title: '',
    type: 'writer',
  });

  const handleOpenLegal = (type: 'privacy' | 'terms' | 'contact') => {
    const titles = {
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      contact: 'Contact Editorial',
    };
    setModalState({
      isOpen: true,
      title: titles[type],
      type,
    });
  };

  const handleOpenWriterModal = () => {
    setModalState({
      isOpen: true,
      title: 'Start Writing on Mindloop',
      type: 'writer',
    });
  };

  const handleScrollToSubscribe = () => {
    const heroInput = document.getElementById('hero-email');
    if (heroInput) {
      heroInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        heroInput.focus();
      }, 500);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      {/* 1. Navbar (fixed, transparent) */}
      <Navbar onOpenWriterModal={handleOpenWriterModal} />

      <main>
        {/* 2. Hero Section */}
        <HeroSection />

        {/* 3. Search has changed Section */}
        <SearchChangedSection />

        {/* 4. Mission Section */}
        <MissionSection />

        {/* 5. Solution Section */}
        <SolutionSection />

        {/* 6. CTA Section */}
        <CTASection
          onSubscribeClick={handleScrollToSubscribe}
          onStartWritingClick={handleOpenWriterModal}
        />
      </main>

      {/* 7. Footer */}
      <Footer onOpenLegal={handleOpenLegal} />

      {/* Interactive Modals */}
      <Modal
        isOpen={modalState.isOpen}
        title={modalState.title}
        type={modalState.type}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
