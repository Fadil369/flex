import * as FlexPlugin from '@twilio/flex-plugin';

import NamePlugin from './NamePlugin';

// Suppress ResizeObserver errors (common in dev environments)
const resizeObserverErrorHandler = (error) => {
  if (
    error instanceof DOMException &&
    error.name === 'ResizeObserver loop completed with undelivered notifications.'
  ) {
    return;
  }
  throw error;
};

// Add error handler to window
if (window) {
  const originalErrorHandler = window.onerror;
  window.onerror = function (msg, url, lineNo, columnNo, error) {
    if (msg && msg.includes('ResizeObserver loop completed')) {
      return true; // Suppress the error
    }
    if (originalErrorHandler) {
      return originalErrorHandler.apply(this, arguments);
    }
  };
}

FlexPlugin.loadPlugin(NamePlugin);
