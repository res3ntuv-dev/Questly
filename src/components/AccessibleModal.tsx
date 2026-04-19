"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useKeyboardNavigation, useFocusManagement, useAnnouncer } from "@/hooks/useKeyboardNavigation";

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  closeOnEscape?: boolean;
  closeOnOverlay?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

export function AccessibleModal({
  isOpen,
  onClose,
  title,
  children,
  closeOnEscape = true,
  closeOnOverlay = true,
  size = "md"
}: AccessibleModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { trapFocus, restoreFocus } = useFocusManagement(triggerRef, modalRef);
  const { announce } = useAnnouncer();

  // Handle keyboard navigation
  useKeyboardNavigation(
    closeOnEscape ? onClose : undefined,
    undefined,
    undefined,
    isOpen
  );

  // Focus management
  useEffect(() => {
    if (isOpen) {
      trapFocus();
      announce(`Otwarto okno: ${title}`, "assertive");
      // Prevent body scroll
      document.body.style.overflow = "hidden";
    } else {
      restoreFocus();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, title, trapFocus, restoreFocus, announce]);

  // Handle overlay click
  const handleOverlayClick = (event: React.MouseEvent) => {
    if (closeOnOverlay && event.target === event.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl"
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <div
        ref={modalRef}
        className={`relative w-full ${sizeClasses[size]} bg-white rounded-lg shadow-xl focus:outline-none`}
        tabIndex={-1}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 id="modal-title" className="text-xl font-semibold">
            {title}
          </h2>
          <button
            ref={triggerRef}
            type="button"
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            aria-label="Zamknij okno dialogowe"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div id="modal-description" className="p-6">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
