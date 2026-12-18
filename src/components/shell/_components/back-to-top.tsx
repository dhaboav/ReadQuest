'use client';

import { cn } from 'cn';
import { ChevronUpIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

export function BackToTop() {
  const { isVisible, scrollToTop } = useBackToTop();

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className={cn(
        'bg-primary text-background fixed right-4 bottom-2 z-50 flex h-8 w-8 items-center justify-center rounded-full text-xl shadow-lg transition-all duration-300 hover:animate-pulse lg:bottom-4',
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <ChevronUpIcon />
    </button>
  );
}

// Hooks
function useBackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 50); // in px
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return { isVisible, scrollToTop };
}
