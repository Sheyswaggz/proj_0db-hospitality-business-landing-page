/**
 * Main JavaScript initialization and module coordination
 * Coordinates all JavaScript modules and provides fallbacks for JavaScript-disabled browsers
 */

// Import modules
import { initAnimations } from './animations.js';
import { initInteractions } from './interactions.js';
import { initNavigation } from './navigation.js';
import { initPerformance } from './performance.js';
import { initAccessibility } from './accessibility.js';

/**
 * Application configuration
 */
const APP_CONFIG = {
  name: 'Hospitality Business Landing Page',
  version: '1.0.0',
  debug: false
};

/**
 * Log message with timestamp
 * @param {string} message - Message to log
 * @param {string} level - Log level (info, warn, error)
 */
function log(message, level = 'info') {
  if (!APP_CONFIG.debug && level === 'info') return;

  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

  switch (level) {
  case 'error':
    console.error(logMessage);
    break;
  case 'warn':
    console.warn(logMessage);
    break;
  default:
    console.log(logMessage);
  }
}

/**
 * Check if JavaScript is enabled and remove no-js class
 */
function enableJavaScript() {
  try {
    // Remove no-js class from html element
    const html = document.documentElement;
    html.classList.remove('no-js');
    html.classList.add('js');

    log('JavaScript enabled class added');
  } catch (error) {
    console.error('Error enabling JavaScript class:', error);
  }
}

/**
 * Initialize performance monitoring
 */
function initPerformanceMonitoring() {
  try {
    if (!window.performance) {
      log('Performance API not available', 'warn');
      return;
    }

    // Mark initialization start
    performance.mark('app-init-start');

    log('Performance monitoring initialized');
  } catch (error) {
    console.error('Error initializing performance monitoring:', error);
  }
}

/**
 * Complete performance monitoring
 */
function completePerformanceMonitoring() {
  try {
    if (!window.performance) return;

    // Mark initialization end
    performance.mark('app-init-end');

    // Measure initialization time
    performance.measure('app-init', 'app-init-start', 'app-init-end');

    const measure = performance.getEntriesByName('app-init')[0];
    if (measure) {
      log(`Application initialized in ${measure.duration.toFixed(2)}ms`);
    }

    // Log navigation timing if available
    const navTiming = performance.getEntriesByType('navigation')[0];
    if (navTiming) {
      log(`Page loaded in ${navTiming.loadEventEnd.toFixed(2)}ms`);
      log(`DOM content loaded in ${navTiming.domContentLoadedEventEnd.toFixed(2)}ms`);
    }

  } catch (error) {
    console.error('Error completing performance monitoring:', error);
  }
}

/**
 * Initialize error handling
 */
function initErrorHandling() {
  try {
    // Global error handler
    window.addEventListener('error', (event) => {
      log(`Global error: ${event.message} at ${event.filename}:${event.lineno}:${event.colno}`, 'error');

      // Prevent default error handling in production
      if (!APP_CONFIG.debug) {
        event.preventDefault();
      }
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      log(`Unhandled promise rejection: ${event.reason}`, 'error');

      // Prevent default handling in production
      if (!APP_CONFIG.debug) {
        event.preventDefault();
      }
    });

    log('Error handling initialized');
  } catch (error) {
    console.error('Error initializing error handling:', error);
  }
}

/**
 * Check browser compatibility
 */
function checkBrowserCompatibility() {
  try {
    const features = {
      'IntersectionObserver': 'IntersectionObserver' in window,
      'Promise': 'Promise' in window,
      'Fetch': 'fetch' in window,
      'FormData': 'FormData' in window,
      'LocalStorage': 'localStorage' in window
    };

    const unsupported = Object.entries(features)
      .filter(([_name, supported]) => !supported)
      .map(([name]) => name);

    if (unsupported.length > 0) {
      log(`Unsupported features: ${unsupported.join(', ')}`, 'warn');
      return false;
    }

    log('Browser compatibility check passed');
    return true;

  } catch (error) {
    console.error('Error checking browser compatibility:', error);
    return false;
  }
}

/**
 * Initialize all application modules
 */
function initializeModules() {
  try {
    log('Starting module initialization');

    // Initialize modules in sequence
    const modules = [
      { name: 'Performance', init: initPerformance },
      { name: 'Accessibility', init: initAccessibility },
      { name: 'Animations', init: initAnimations },
      { name: 'Interactions', init: initInteractions },
      { name: 'Navigation', init: initNavigation }
    ];

    let successCount = 0;
    let failCount = 0;

    modules.forEach(module => {
      try {
        log(`Initializing ${module.name} module`);
        module.init();
        successCount++;
        log(`${module.name} module initialized successfully`);
      } catch (error) {
        failCount++;
        log(`Failed to initialize ${module.name} module: ${error.message}`, 'error');
        console.error(`${module.name} initialization error:`, error);
      }
    });

    log(`Module initialization complete: ${successCount} succeeded, ${failCount} failed`);

    return failCount === 0;

  } catch (error) {
    console.error('Fatal error during module initialization:', error);
    return false;
  }
}

/**
 * Setup accessibility features
 */
function setupAccessibility() {
  try {
    // Add skip link functionality
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', (event) => {
        event.preventDefault();
        const target = document.querySelector(skipLink.getAttribute('href'));
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus();
        }
      });
    }

    // Ensure focusable elements have focus indicators
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        document.body.classList.add('keyboard-nav');
      }
    });

    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-nav');
    });

    log('Accessibility features initialized');

  } catch (error) {
    console.error('Error setting up accessibility:', error);
  }
}

/**
 * Initialize the application
 */
function init() {
  try {
    log(`Initializing ${APP_CONFIG.name} v${APP_CONFIG.version}`);

    // Start performance monitoring
    initPerformanceMonitoring();

    // Enable JavaScript indicators
    enableJavaScript();

    // Initialize error handling
    initErrorHandling();

    // Check browser compatibility
    const compatible = checkBrowserCompatibility();
    if (!compatible) {
      log('Browser may not support all features', 'warn');
    }

    // Setup accessibility
    setupAccessibility();

    // Initialize all modules
    const modulesInitialized = initializeModules();

    // Complete performance monitoring
    completePerformanceMonitoring();

    if (modulesInitialized) {
      log('Application initialized successfully');
    } else {
      log('Application initialized with errors', 'warn');
    }

  } catch (error) {
    console.error('Fatal error during application initialization:', error);
  }
}

/**
 * Check if DOM is ready and initialize
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

/**
 * Handle page visibility changes
 */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    log('Page hidden');
  } else {
    log('Page visible');
  }
});

/**
 * Handle page unload
 */
window.addEventListener('beforeunload', () => {
  log('Page unloading');
});

/**
 * Export for testing purposes
 */
export { init, APP_CONFIG };
