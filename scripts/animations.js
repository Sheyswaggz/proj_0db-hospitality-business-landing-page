/**
 * Scroll-triggered reveal animations using Intersection Observer API
 * Implements performance-optimized animations with stagger timing and accessibility support
 */

/**
 * Configuration for animation behavior
 */
const ANIMATION_CONFIG = {
  staggerDelay: 150, // Delay between elements in milliseconds
  threshold: 0.15, // Percentage of element visibility to trigger
  rootMargin: '0px 0px -50px 0px', // Trigger slightly before element enters viewport
};

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if reduced motion is preferred
 */
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Initialize reveal animations for specified elements
 */
function initRevealAnimations() {
  try {
    // Check for Intersection Observer support
    if (!('IntersectionObserver' in window)) {
      console.warn('IntersectionObserver not supported, skipping animations');
      // Show all elements immediately
      document.querySelectorAll('[data-reveal]').forEach(el => {
        el.classList.add('revealed');
      });
      return;
    }

    // If user prefers reduced motion, show all elements immediately
    if (prefersReducedMotion()) {
      console.log('Reduced motion preferred, disabling scroll animations');
      document.querySelectorAll('[data-reveal]').forEach(el => {
        el.classList.add('revealed');
      });
      return;
    }

    // Select all elements with reveal animation
    const revealElements = document.querySelectorAll('[data-reveal]');

    if (revealElements.length === 0) {
      console.log('No elements with data-reveal attribute found');
      return;
    }

    console.log(`Initializing reveal animations for ${revealElements.length} elements`);

    // Track revealed elements
    const revealedElements = new Set();

    // Create Intersection Observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !revealedElements.has(entry.target)) {
          // Get stagger index from data attribute or use 0
          const staggerIndex = parseInt(entry.target.dataset.revealIndex || '0', 10);
          const delay = staggerIndex * ANIMATION_CONFIG.staggerDelay;

          // Apply reveal with stagger delay
          setTimeout(() => {
            entry.target.classList.add('revealed');
            revealedElements.add(entry.target);

            console.log(`Revealed element: ${entry.target.className}, delay: ${delay}ms`);
          }, delay);

          // Stop observing once revealed (performance optimization)
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: ANIMATION_CONFIG.threshold,
      rootMargin: ANIMATION_CONFIG.rootMargin
    });

    // Observe all reveal elements
    revealElements.forEach((element, index) => {
      // Set stagger index if not already set
      if (!element.dataset.revealIndex) {
        element.dataset.revealIndex = index.toString();
      }
      observer.observe(element);
    });

    console.log('Reveal animations initialized successfully');

  } catch (error) {
    console.error('Error initializing reveal animations:', error);
    // Fallback: show all elements
    document.querySelectorAll('[data-reveal]').forEach(el => {
      el.classList.add('revealed');
    });
  }
}

/**
 * Apply data-reveal attributes to animatable elements
 */
function setupRevealElements() {
  try {
    // Target elements for reveal animations
    const selectors = [
      '.service-card',
      '.testimonial-card',
      '.about-content',
      '.contact-content',
      '.hero-content',
      '.hero-image'
    ];

    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element, index) => {
        element.dataset.reveal = 'true';
        // Group elements by selector for staggering within groups
        element.dataset.revealIndex = index.toString();
      });
    });

    console.log('Reveal elements setup complete');
  } catch (error) {
    console.error('Error setting up reveal elements:', error);
  }
}

/**
 * Handle reduced motion preference changes
 */
function handleMotionPreferenceChange() {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  mediaQuery.addEventListener('change', (e) => {
    console.log(`Motion preference changed: ${e.matches ? 'reduced' : 'no-preference'}`);

    if (e.matches) {
      // User now prefers reduced motion, reveal all hidden elements
      document.querySelectorAll('[data-reveal]:not(.revealed)').forEach(el => {
        el.classList.add('revealed');
      });
    }
  });
}

/**
 * Initialize all animation features
 */
export function initAnimations() {
  try {
    console.log('Initializing animation module');

    // Setup elements for reveal
    setupRevealElements();

    // Initialize reveal animations
    initRevealAnimations();

    // Handle motion preference changes
    handleMotionPreferenceChange();

    console.log('Animation module initialized successfully');
  } catch (error) {
    console.error('Fatal error in animation module:', error);
  }
}

// Auto-initialize if not using module system
if (typeof module === 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimations);
  } else {
    initAnimations();
  }
}
