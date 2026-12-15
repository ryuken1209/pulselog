'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { driver, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const TOUR_STORAGE_KEY = 'pulselog_tour_done';
export const TOUR_REPLAY_SESSION_KEY = 'pulselog_replay_tour';
export const START_TOUR_EVENT = 'pulselog:start-tour';

function getVisibleTourElement(tourId: string): Element {
  const candidates = document.querySelectorAll(`[data-tour="${tourId}"]`);
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return candidates[0] ?? document.body;
}

export function ProductTour() {
  const pathname = usePathname();
  const activeDriverRef = useRef<Driver | null>(null);

  const startTour = useCallback(() => {
    if (activeDriverRef.current) {
      activeDriverRef.current.destroy();
    }

    const driverObj = driver({
      showProgress: true,
      progressText: '{{current}}/{{total}}',
      allowClose: true,
      animate: true,
      smoothScroll: true,
      overlayColor: '#09090b',
      overlayOpacity: 0.55,
      stagePadding: 6,
      stageRadius: 12,
      popoverClass: 'pulselog-tour-popover',
      nextBtnText: 'Next',
      prevBtnText: 'Back',
      doneBtnText: 'Done',
      steps: [
        {
          element: () => getVisibleTourElement('workspace-switcher'),
          popover: {
            title: 'Your App Workspace',
            description:
              'Each workspace holds separate release notes and its own public API key. Switch workspaces or create a new one anytime.',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: () => getVisibleTourElement('new-post-btn'),
          popover: {
            title: 'Publish Updates',
            description:
              'Create New, Improvement, or Bug Fix posts in Markdown with a side-by-side live preview before saving or publishing.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: () => getVisibleTourElement('posts-list'),
          popover: {
            title: 'Track Drafts & Reactions',
            description:
              'Published posts appear live in your widget while drafts stay hidden, alongside real-time 🔥, ❤️, and 👍 reaction counts.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: () => getVisibleTourElement('nav-appearance'),
          popover: {
            title: 'Match Your Brand',
            description:
              'Customize your workspace name and brand launcher color while previewing the floating changelog drawer live.',
            side: 'right',
            align: 'center',
          },
        },
        {
          element: () => getVisibleTourElement('nav-install'),
          popover: {
            title: 'Embed in 1 Line',
            description:
              'Grab your pre-filled <code>&lt;script&gt;</code> snippet with your public key or open <code>/demo</code> to test the live widget immediately.',
            side: 'right',
            align: 'center',
          },
        },
      ],
      onDestroyed: () => {
        try {
          window.localStorage.setItem(TOUR_STORAGE_KEY, 'true');
        } catch {
          // Ignore storage errors in restricted browsing contexts.
        }
        activeDriverRef.current = null;
      },
    });

    activeDriverRef.current = driverObj;
    driverObj.drive();
  }, []);

  useEffect(() => {
    if (pathname !== '/dashboard') return;

    let shouldStart = false;
    try {
      const replayRequested =
        window.sessionStorage.getItem(TOUR_REPLAY_SESSION_KEY) === '1';
      if (replayRequested) {
        window.sessionStorage.removeItem(TOUR_REPLAY_SESSION_KEY);
        shouldStart = true;
      } else {
        shouldStart =
          window.localStorage.getItem(TOUR_STORAGE_KEY) !== 'true';
      }
    } catch {
      shouldStart = false;
    }

    if (!shouldStart) return;

    const timer = window.setTimeout(() => {
      startTour();
    }, 180);

    return () => window.clearTimeout(timer);
  }, [pathname, startTour]);

  useEffect(() => {
    function handleStartTour() {
      startTour();
    }

    window.addEventListener(START_TOUR_EVENT, handleStartTour);
    return () => {
      window.removeEventListener(START_TOUR_EVENT, handleStartTour);
      if (activeDriverRef.current) {
        activeDriverRef.current.destroy();
        activeDriverRef.current = null;
      }
    };
  }, [startTour]);

  return null;
}
