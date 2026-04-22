"use client";

import { useEffect, useRef, useCallback } from "react";

interface UseModalA11yOptions {
  isOpen: boolean;
  onClose: () => void;
  /** ID of the element labelling the modal (usually the <h2> id) */
  labelledById?: string;
}

/**
 * Provides full WCAG 2.1 AA modal accessibility:
 * - Locks body scroll while open
 * - Traps Tab / Shift+Tab focus inside the modal container
 * - Closes on Escape
 * - Restores focus to the element that was focused before the modal opened
 *
 * Usage:
 *   const { containerRef, overlayProps, containerProps } = useModalA11y({ isOpen, onClose, labelledById: "my-modal-title" });
 *   <div {...overlayProps}><div ref={containerRef} {...containerProps}>…</div></div>
 */
export function useModalA11y({ isOpen, onClose, labelledById }: UseModalA11yOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Save previously focused element and lock scroll when opened
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      // Focus first focusable element inside the modal
      requestAnimationFrame(() => {
        const first = getFirstFocusable(containerRef.current);
        first?.focus();
      });
    } else {
      document.body.style.overflow = "";
      // Restore focus to the element that triggered the modal
      previousFocusRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Focus trap — Tab / Shift+Tab
  const handleTabKey = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const focusable = getFocusableElements(containerRef.current);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }, []);

  // Overlay click closes modal
  const handleOverlayClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  const overlayProps = {
    onClick: handleOverlayClick,
  } as const;

  const containerProps = {
    ref: containerRef,
    role: "dialog" as const,
    "aria-modal": true,
    "aria-labelledby": labelledById,
    onKeyDown: handleTabKey,
    tabIndex: -1,
  };

  return { containerRef, overlayProps, containerProps };
}

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.closest("[hidden]"));
}

function getFirstFocusable(container: HTMLElement | null): HTMLElement | null {
  return getFocusableElements(container)[0] ?? null;
}
