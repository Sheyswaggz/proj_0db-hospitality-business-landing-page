/**
 * Accessibility enhancements module
 * Implements keyboard navigation, focus management, and ARIA live regions
 * Ensures WCAG 2.1 AA compliance
 */

/**
 * Configuration for accessibility features
 */
const ACCESSIBILITY_CONFIG = {
  focusOutlineColor: '#1e40af',
  announcementDelay: 100,
  debug: false
};

/**
 * Log accessibility-related messages
 * @param {string} message - Message to log
 * @param {string} level - Log level (info, warn, error)
 */
function logAccessibility(message, level = 'info') {
  if (!ACCESSIBILITY_CONFIG.debug && level === 'info') return;

  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [A11Y:${level.toUpperCase()}] ${message}`;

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
 * Create ARIA live region for screen reader announcements
 * @returns {HTMLElement} Live region element
 */
function createLiveRegion() {
  try {
    // Check if live region already exists
    let liveRegion = document.getElementById('aria-live-region');

    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'aria-live-region';
      liveRegion.className = 'visually-hidden';
      liveRegion.setAttribute('role', 'status');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');

      document.body.appendChild(liveRegion);
      logAccessibility('ARIA live region created');
    }

    return liveRegion;

  } catch (error) {
    logAccessibility(`Error creating live region: ${error.message}`, 'error');
    console.error('Live region creation error:', error);
    return null;
  }
}

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - Announcement priority (polite or assertive)
 */
export function announceToScreenReader(message, priority = 'polite') {
  try {
    if (!message || typeof message !== 'string') {
      logAccessibility('Invalid announcement message', 'warn');
      return;
    }

    const liveRegion = createLiveRegion();
    if (!liveRegion) {
      logAccessibility('Live region not available for announcement', 'error');
      return;
    }

    // Set priority
    liveRegion.setAttribute('aria-live', priority);

    // Clear previous message
    liveRegion.textContent = '';

    // Set new message with delay for screen readers to process
    setTimeout(() => {
      liveRegion.textContent = message;
      logAccessibility(`Announced: "${message}" (${priority})`);
    }, ACCESSIBILITY_CONFIG.announcementDelay);

  } catch (error) {
    logAccessibility(`Error announcing to screen reader: ${error.message}`, 'error');
    console.error('Screen reader announcement error:', error);
  }
}

/**
 * Initialize keyboard navigation support
 */
function initKeyboardNavigation() {
  try {
    logAccessibility('Initializing keyboard navigation');

    // Track keyboard usage
    let isUsingKeyboard = false;

    // Detect keyboard navigation
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        isUsingKeyboard = true;
        document.body.classList.add('keyboard-nav');
        logAccessibility('Keyboard navigation activated');
      }

      // Escape key handling for modals and dialogs
      if (event.key === 'Escape') {
        const activeModal = document.querySelector('[role="dialog"][aria-modal="true"]:not([hidden])');
        if (activeModal) {
          const closeButton = activeModal.querySelector('[data-close], [aria-label*="close" i]');
          if (closeButton) {
            closeButton.click();
            announceToScreenReader('Dialog closed');
          }
        }
      }
    });

    // Detect mouse usage
    document.addEventListener('mousedown', () => {
      if (isUsingKeyboard) {
        isUsingKeyboard = false;
        document.body.classList.remove('keyboard-nav');
        logAccessibility('Keyboard navigation deactivated');
      }
    });

    // Handle Enter and Space on interactive elements
    document.addEventListener('keydown', (event) => {
      const target = event.target;

      // Only handle custom interactive elements, not native buttons/links
      if (target.matches('[role="button"]:not(button):not(a)')) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          target.click();
          logAccessibility(`Activated element via keyboard: ${target.textContent?.trim()}`);
        }
      }
    });

    logAccessibility('Keyboard navigation initialized');

  } catch (error) {
    logAccessibility(`Error initializing keyboard navigation: ${error.message}`, 'error');
    console.error('Keyboard navigation initialization error:', error);
  }
}

/**
 * Initialize focus management
 */
function initFocusManagement() {
  try {
    logAccessibility('Initializing focus management');

    // Store last focused element before page interactions
    let lastFocusedElement = null;

    document.addEventListener('focusin', (event) => {
      lastFocusedElement = event.target;
    });

    // Handle skip links
    const skipLinks = document.querySelectorAll('.skip-link, [href^="#"][class*="skip"]');
    skipLinks.forEach(link => {
      link.addEventListener('click', (event) => {
        event.preventDefault();

        const targetId = link.getAttribute('href');
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
          // Make target focusable if not already
          const originalTabIndex = targetElement.getAttribute('tabindex');
          if (!originalTabIndex) {
            targetElement.setAttribute('tabindex', '-1');
          }

          // Focus target
          targetElement.focus();

          // Restore original tabindex after focus
          if (!originalTabIndex) {
            targetElement.addEventListener('blur', () => {
              targetElement.removeAttribute('tabindex');
            }, { once: true });
          }

          announceToScreenReader(`Skipped to ${targetElement.getAttribute('aria-label') || targetElement.textContent?.substring(0, 50) || 'content'}`);
          logAccessibility(`Focus moved to: ${targetId}`);
        }
      });
    });

    // Focus trap for modals
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        const modal = document.querySelector('[role="dialog"][aria-modal="true"]:not([hidden])');

        if (modal) {
          const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );

          if (focusableElements.length === 0) return;

          const firstFocusable = focusableElements[0];
          const lastFocusable = focusableElements[focusableElements.length - 1];

          if (event.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstFocusable) {
              event.preventDefault();
              lastFocusable.focus();
            }
          } else {
            // Tab
            if (document.activeElement === lastFocusable) {
              event.preventDefault();
              firstFocusable.focus();
            }
          }
        }
      }
    });

    logAccessibility('Focus management initialized');

  } catch (error) {
    logAccessibility(`Error initializing focus management: ${error.message}`, 'error');
    console.error('Focus management initialization error:', error);
  }
}

/**
 * Enhance form accessibility
 */
function enhanceFormAccessibility() {
  try {
    logAccessibility('Enhancing form accessibility');

    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
      // Add form submission announcements
      form.addEventListener('submit', (event) => {
        const submitButton = form.querySelector('[type="submit"]');

        if (submitButton) {
          submitButton.setAttribute('aria-busy', 'true');
          announceToScreenReader('Form submitted, processing...');
        }
      });

      // Enhance input error handling
      const inputs = form.querySelectorAll('input, textarea, select');

      inputs.forEach(input => {
        // Add invalid event listener
        input.addEventListener('invalid', (event) => {
          event.preventDefault();

          const label = form.querySelector(`label[for="${input.id}"]`);
          const fieldName = label ? label.textContent : input.name || 'Field';

          input.setAttribute('aria-invalid', 'true');

          let errorMessage = input.validationMessage;

          // Create or update error message element
          let errorElement = document.getElementById(`${input.id}-error`);

          if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.id = `${input.id}-error`;
            errorElement.className = 'error-message';
            errorElement.setAttribute('role', 'alert');
            input.parentNode.appendChild(errorElement);

            // Link error to input
            const describedBy = input.getAttribute('aria-describedby');
            input.setAttribute(
              'aria-describedby',
              describedBy ? `${describedBy} ${errorElement.id}` : errorElement.id
            );
          }

          errorElement.textContent = errorMessage;
          announceToScreenReader(`${fieldName}: ${errorMessage}`, 'assertive');

          logAccessibility(`Form validation error: ${input.id} - ${errorMessage}`);
        });

        // Clear error on input
        input.addEventListener('input', () => {
          if (input.hasAttribute('aria-invalid')) {
            input.setAttribute('aria-invalid', 'false');

            const errorElement = document.getElementById(`${input.id}-error`);
            if (errorElement) {
              errorElement.textContent = '';
            }
          }
        });
      });
    });

    logAccessibility(`Enhanced ${forms.length} forms for accessibility`);

  } catch (error) {
    logAccessibility(`Error enhancing form accessibility: ${error.message}`, 'error');
    console.error('Form accessibility enhancement error:', error);
  }
}

/**
 * Add ARIA labels to interactive elements missing them
 */
function enhanceAriaLabels() {
  try {
    logAccessibility('Enhancing ARIA labels');

    // Find interactive elements without accessible names
    const interactiveElements = document.querySelectorAll(
      'button:not([aria-label]):not([aria-labelledby]), ' +
      'a:not([aria-label]):not([aria-labelledby]), ' +
      '[role="button"]:not([aria-label]):not([aria-labelledby])'
    );

    interactiveElements.forEach(element => {
      // Skip if element has visible text content
      const textContent = element.textContent?.trim();
      if (textContent && textContent.length > 0) {
        return;
      }

      // Check for images inside
      const img = element.querySelector('img[alt]');
      if (img && img.alt) {
        element.setAttribute('aria-label', img.alt);
        logAccessibility(`Added ARIA label from image alt: ${img.alt}`);
        return;
      }

      // Check for SVG with title
      const svg = element.querySelector('svg title');
      if (svg) {
        element.setAttribute('aria-label', svg.textContent);
        logAccessibility(`Added ARIA label from SVG title: ${svg.textContent}`);
        return;
      }

      // Log warning for elements without accessible names
      logAccessibility(`Interactive element missing accessible name: ${element.tagName}`, 'warn');
    });

    logAccessibility('ARIA labels enhanced');

  } catch (error) {
    logAccessibility(`Error enhancing ARIA labels: ${error.message}`, 'error');
    console.error('ARIA labels enhancement error:', error);
  }
}

/**
 * Initialize heading hierarchy validation
 */
function validateHeadingHierarchy() {
  try {
    logAccessibility('Validating heading hierarchy');

    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let lastLevel = 0;
    let issues = 0;

    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.substring(1), 10);

      if (index === 0 && level !== 1) {
        logAccessibility('First heading should be h1', 'warn');
        issues++;
      }

      if (level > lastLevel + 1) {
        logAccessibility(`Heading hierarchy skip: ${heading.tagName} follows h${lastLevel}`, 'warn');
        issues++;
      }

      lastLevel = level;
    });

    if (issues === 0) {
      logAccessibility('Heading hierarchy is valid');
    } else {
      logAccessibility(`Found ${issues} heading hierarchy issues`, 'warn');
    }

  } catch (error) {
    logAccessibility(`Error validating heading hierarchy: ${error.message}`, 'error');
    console.error('Heading hierarchy validation error:', error);
  }
}

/**
 * Initialize accessibility module
 */
export function initAccessibility() {
  try {
    logAccessibility('Initializing accessibility module');

    // Create ARIA live region
    createLiveRegion();

    // Initialize keyboard navigation
    initKeyboardNavigation();

    // Initialize focus management
    initFocusManagement();

    // Enhance form accessibility
    enhanceFormAccessibility();

    // Enhance ARIA labels
    enhanceAriaLabels();

    // Validate heading hierarchy
    validateHeadingHierarchy();

    // Announce page ready
    announceToScreenReader('Page loaded and ready');

    logAccessibility('Accessibility module initialized successfully');

  } catch (error) {
    logAccessibility(`Error initializing accessibility module: ${error.message}`, 'error');
    console.error('Accessibility module initialization error:', error);
    throw error;
  }
}

/**
 * Export for testing and external use
 */
export { ACCESSIBILITY_CONFIG };
