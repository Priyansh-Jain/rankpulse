import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ModalContextValue {
  onClose: () => void;
  titleId: string;
  contentId: string;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal compound components must be used within Modal.Root');
  }
  return context;
}

// --- Modal.Root ---

interface ModalRootProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

function ModalRoot({ isOpen, onClose, children, size = 'md' }: ModalRootProps) {
  const uniqueId = useId();
  const titleId = `modal-title-${uniqueId}`;
  const contentId = `modal-content-${uniqueId}`;
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Track nested modals with a counter on the body element
      const count = parseInt(document.body.dataset.modalCount || '0', 10) + 1;
      document.body.dataset.modalCount = String(count);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      const count = parseInt(document.body.dataset.modalCount || '1', 10) - 1;
      document.body.dataset.modalCount = String(Math.max(0, count));
      if (count <= 0) {
        document.body.style.overflow = '';
        delete document.body.dataset.modalCount;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      previouslyFocusedRef.current = document.activeElement as HTMLElement;
      setVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimateIn(true);
        });
      });
    } else {
      setAnimateIn(false);
      const timeout = setTimeout(() => {
        setVisible(false);
        if (previouslyFocusedRef.current) {
          previouslyFocusedRef.current.focus();
          previouslyFocusedRef.current = null;
        }
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const didFocusRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      didFocusRef.current = false;
      return;
    }

    if (!modalRef.current) return;
    const modal = modalRef.current;

    if (!didFocusRef.current) {
      didFocusRef.current = true;
      const firstInput = modal.querySelector<HTMLElement>('input, select, textarea');
      if (firstInput) {
        firstInput.focus();
      } else {
        const firstFocusable = modal.querySelector<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;

      const focusable = modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!visible) return null;

  return (
    <ModalContext.Provider value={{ onClose, titleId, contentId }}>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="min-h-screen px-4 flex items-center justify-center">
          <div
            className={cn(
              'fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-200',
              animateIn ? 'opacity-100' : 'opacity-0'
            )}
            onClick={onClose}
          />

          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={contentId}
            className={cn(
              'relative w-full bg-background-secondary rounded-xl border border-border-subtle shadow-modal glass-strong transition-all duration-200 ease-out',
              animateIn ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
              sizeClasses[size]
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </ModalContext.Provider>
  );
}

// --- Modal.Header ---

interface ModalHeaderProps {
  children?: ReactNode;
  title?: string;
}

function ModalHeader({ children, title }: ModalHeaderProps) {
  const { onClose, titleId } = useModalContext();

  return (
    <div className="flex items-center justify-between p-6 border-b border-border-subtle">
      {children || (
        <h2 id={titleId} className="text-h1 text-text-primary">{title}</h2>
      )}
      <button
        onClick={onClose}
        aria-label="Close"
        className="p-2 text-text-muted hover:text-text-primary hover:bg-background-tertiary rounded-lg transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

// --- Modal.Title ---

function ModalTitle({ children }: { children: ReactNode }) {
  const { titleId } = useModalContext();
  return (
    <h2 id={titleId} className="text-h1 text-text-primary">{children}</h2>
  );
}

// --- Modal.Body ---

function ModalBody({ children }: { children: ReactNode }) {
  const { contentId } = useModalContext();
  return (
    <div id={contentId} className="p-6 max-h-[85vh] overflow-y-auto">{children}</div>
  );
}

// --- Modal.Footer ---

function ModalFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end gap-3 px-6 py-4 border-t border-border-subtle">
      {children}
    </div>
  );
}

// --- Modal.CloseButton ---

function ModalCloseButton() {
  const { onClose } = useModalContext();

  return (
    <button
      onClick={onClose}
      aria-label="Close"
      className="p-2 text-text-muted hover:text-text-primary hover:bg-background-tertiary rounded-lg transition-colors"
    >
      <X className="w-5 h-5" />
    </button>
  );
}

// --- Compound export ---

export const Modal = {
  Root: ModalRoot,
  Header: ModalHeader,
  Title: ModalTitle,
  Body: ModalBody,
  Footer: ModalFooter,
  CloseButton: ModalCloseButton,
};
