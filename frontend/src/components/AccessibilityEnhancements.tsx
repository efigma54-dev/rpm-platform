import React, { useEffect, useRef } from 'react';

const AccessibilityEnhancements: React.FC = () => {
  const skipLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    // Add keyboard navigation support
    const handleKeyDown = (e: KeyboardEvent) => {
      // Tab navigation enhancement
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }

      // Escape key to close modals
      if (e.key === 'Escape') {
        const modals = document.querySelectorAll('[role="dialog"]');
        modals.forEach(modal => {
          if (modal.getAttribute('aria-hidden') === 'false') {
            modal.setAttribute('aria-hidden', 'true');
          }
        });
      }

      // Alt + 1-9 for quick navigation
      if (e.altKey && e.key >= '1' && e.key <= '9') {
        const sectionIndex = parseInt(e.key) - 1;
        const sections = document.querySelectorAll('section[id], main[id]');
        if (sections[sectionIndex]) {
          sections[sectionIndex].scrollIntoView({ behavior: 'smooth' });
          (sections[sectionIndex] as HTMLElement).focus();
        }
      }
    };

    // Remove keyboard navigation class when using mouse
    const handleMouseDown = () => {
      document.body.classList.remove('keyboard-navigation');
    };

    // Announce page changes to screen readers without triggering infinite loops
    const announcePageChanges = (mutationsList: MutationRecord[]) => {
      const announcer = document.getElementById('sr-announcer');
      if (!announcer) return;

      // Only announce if mutations happened outside the screen reader announcer itself
      const hasExternalMutations = mutationsList.some(mutation => {
        return !announcer.contains(mutation.target);
      });

      if (hasExternalMutations) {
        announcer.textContent = 'Page content updated';
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    // Focus management for dynamic content
    const observer = new MutationObserver(announcePageChanges);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* Skip to main content link */}
      <a
        ref={skipLinkRef}
        href="#main"
        aria-label="Skip to main content"
        style={{
          position: 'absolute',
          top: '-40px',
          left: '6px',
          background: '#7C5CFC',
          color: 'white',
          padding: '8px',
          textDecoration: 'none',
          borderRadius: '4px',
          zIndex: 10000,
          transition: 'top 0.3s'
        }}
        onFocus={(e) => {
          const target = e.target as HTMLAnchorElement;
          target.style.top = '6px';
        }}
        onBlur={(e) => {
          const target = e.target as HTMLAnchorElement;
          target.style.top = '-40px';
        }}
      >
        Skip to main content
      </a>

      {/* Screen reader announcer */}
      <div
        id="sr-announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          left: '-10000px',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      />

      {/* Accessibility styles */}
      <style>{`
        /* Keyboard navigation focus styles */
        .keyboard-navigation *:focus {
          outline: 2px solid #7C5CFC !important;
          outline-offset: 2px !important;
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          * {
            border-width: 2px !important;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
        
        /* Screen reader only text */
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        
        /* Focus visible for better keyboard navigation */
        *:focus-visible {
          outline: 2px solid #7C5CFC;
          outline-offset: 2px;
        }
        
        /* Skip link styling */
        .skip-link:focus {
          top: 6px;
        }
      `}</style>
    </>
  );
};

export default AccessibilityEnhancements;
