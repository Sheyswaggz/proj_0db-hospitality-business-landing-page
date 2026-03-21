/**
 * Performance optimization module
 * Implements image lazy loading using Intersection Observer API
 * Handles WebP format detection and fallback strategies
 */

/**
 * Configuration for performance optimizations
 */
const PERFORMANCE_CONFIG = {
  lazyLoadRootMargin: '50px',
  lazyLoadThreshold: 0.01,
  webpSupported: null,
  debug: false
};

/**
 * Log performance-related messages
 * @param {string} message - Message to log
 * @param {string} level - Log level (info, warn, error)
 */
function logPerformance(message, level = 'info') {
  if (!PERFORMANCE_CONFIG.debug && level === 'info') return;

  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [PERFORMANCE:${level.toUpperCase()}] ${message}`;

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
 * Check if browser supports WebP format
 * @returns {Promise<boolean>} True if WebP is supported
 */
function checkWebPSupport() {
  return new Promise((resolve) => {
    if (PERFORMANCE_CONFIG.webpSupported !== null) {
      resolve(PERFORMANCE_CONFIG.webpSupported);
      return;
    }

    const webp = new Image();
    webp.onload = webp.onerror = function () {
      PERFORMANCE_CONFIG.webpSupported = webp.height === 2;
      logPerformance(`WebP support: ${PERFORMANCE_CONFIG.webpSupported}`);
      resolve(PERFORMANCE_CONFIG.webpSupported);
    };
    webp.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
  });
}

/**
 * Load image with proper error handling
 * @param {HTMLImageElement} img - Image element to load
 * @param {string} src - Source URL to load
 */
function loadImage(img, src) {
  return new Promise((resolve, reject) => {
    const tempImg = new Image();

    tempImg.onload = function () {
      img.src = src;
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-loaded');
      logPerformance(`Image loaded: ${src}`);
      resolve();
    };

    tempImg.onerror = function () {
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-error');
      logPerformance(`Failed to load image: ${src}`, 'error');
      reject(new Error(`Failed to load image: ${src}`));
    };

    tempImg.src = src;
  });
}

/**
 * Load an image element with lazy loading
 * @param {HTMLImageElement} img - Image element to lazy load
 */
async function lazyLoadImage(img) {
  try {
    // Mark image as loading
    img.classList.add('lazy-loading');

    // Check for data-src attribute
    const dataSrc = img.dataset.src;
    const dataSrcset = img.dataset.srcset;

    if (!dataSrc && !dataSrcset && !img.hasAttribute('loading')) {
      logPerformance('Image has no lazy load attributes, skipping', 'warn');
      img.classList.remove('lazy-loading');
      return;
    }

    // Get WebP support status
    const webpSupported = await checkWebPSupport();

    // Load srcset if available
    if (dataSrcset) {
      img.srcset = dataSrcset;
    }

    // Load main src
    if (dataSrc) {
      // Check if WebP alternative exists
      if (webpSupported && img.dataset.srcWebp) {
        await loadImage(img, img.dataset.srcWebp);
      } else {
        await loadImage(img, dataSrc);
      }
    } else if (img.hasAttribute('loading') && img.getAttribute('loading') === 'lazy') {
      // Native lazy loading, just observe
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-loaded');
    }

    // Remove data attributes to prevent reprocessing
    delete img.dataset.src;
    delete img.dataset.srcset;
    delete img.dataset.srcWebp;

    // Dispatch load event
    img.dispatchEvent(new CustomEvent('lazyloaded', {
      bubbles: true,
      detail: { src: img.src }
    }));

  } catch (error) {
    logPerformance(`Error lazy loading image: ${error.message}`, 'error');

    // Fallback to original src if available
    if (img.dataset.src) {
      try {
        await loadImage(img, img.dataset.src);
      } catch (fallbackError) {
        logPerformance(`Fallback load failed: ${fallbackError.message}`, 'error');
      }
    }
  }
}

/**
 * Initialize Intersection Observer for lazy loading
 * @returns {IntersectionObserver|null} Observer instance or null if not supported
 */
function createLazyLoadObserver() {
  if (!('IntersectionObserver' in window)) {
    logPerformance('IntersectionObserver not supported, using fallback', 'warn');
    return null;
  }

  const observerOptions = {
    root: null,
    rootMargin: PERFORMANCE_CONFIG.lazyLoadRootMargin,
    threshold: PERFORMANCE_CONFIG.lazyLoadThreshold
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;

        // Unobserve first to prevent multiple triggers
        obs.unobserve(img);

        // Load the image
        lazyLoadImage(img).catch(error => {
          logPerformance(`Observer load failed: ${error.message}`, 'error');
        });
      }
    });
  }, observerOptions);

  logPerformance('Intersection Observer created for lazy loading');
  return observer;
}

/**
 * Fallback lazy loading for browsers without Intersection Observer
 * @param {NodeList} images - Images to lazy load
 */
function fallbackLazyLoad(images) {
  logPerformance('Using fallback lazy loading strategy');

  let lazyLoadThrottleTimeout;

  function lazyLoad() {
    if (lazyLoadThrottleTimeout) {
      clearTimeout(lazyLoadThrottleTimeout);
    }

    lazyLoadThrottleTimeout = setTimeout(() => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;

      images.forEach(img => {
        if (img.classList.contains('lazy-loaded') || img.classList.contains('lazy-loading')) {
          return;
        }

        const rect = img.getBoundingClientRect();
        const imgTop = rect.top + scrollTop;

        // Load if image is within viewport + margin
        if (imgTop < scrollTop + windowHeight + 200) {
          lazyLoadImage(img).catch(error => {
            logPerformance(`Fallback load failed: ${error.message}`, 'error');
          });
        }
      });

      // Remove listeners if all images are loaded
      const remainingImages = Array.from(images).filter(
        img => !img.classList.contains('lazy-loaded') && !img.classList.contains('lazy-error')
      );

      if (remainingImages.length === 0) {
        window.removeEventListener('scroll', lazyLoad);
        window.removeEventListener('resize', lazyLoad);
        window.removeEventListener('orientationchange', lazyLoad);
        logPerformance('All images loaded, fallback listeners removed');
      }
    }, 20);
  }

  // Initial check
  lazyLoad();

  // Add event listeners
  window.addEventListener('scroll', lazyLoad, { passive: true });
  window.addEventListener('resize', lazyLoad, { passive: true });
  window.addEventListener('orientationchange', lazyLoad, { passive: true });

  logPerformance('Fallback lazy loading initialized');
}

/**
 * Initialize lazy loading for all images
 */
function initLazyLoading() {
  try {
    logPerformance('Initializing lazy loading');

    // Find all images with lazy loading attributes
    const lazyImages = document.querySelectorAll('img[data-src], img[loading="lazy"]');

    if (lazyImages.length === 0) {
      logPerformance('No lazy load images found');
      return;
    }

    logPerformance(`Found ${lazyImages.length} images for lazy loading`);

    // Create observer
    const observer = createLazyLoadObserver();

    if (observer) {
      // Use Intersection Observer
      lazyImages.forEach(img => {
        observer.observe(img);
      });
      logPerformance('Intersection Observer attached to all lazy images');
    } else {
      // Use fallback
      fallbackLazyLoad(lazyImages);
    }

  } catch (error) {
    logPerformance(`Error initializing lazy loading: ${error.message}`, 'error');
    console.error('Lazy loading initialization error:', error);
  }
}

/**
 * Prefetch critical resources
 */
function prefetchCriticalResources() {
  try {
    // Get all images that should be loaded eagerly
    const eagerImages = document.querySelectorAll('img[loading="eager"]');

    eagerImages.forEach(img => {
      if (img.complete) {
        logPerformance(`Image already loaded: ${img.src}`);
      } else {
        img.addEventListener('load', () => {
          logPerformance(`Eager image loaded: ${img.src}`);
        }, { once: true });

        img.addEventListener('error', () => {
          logPerformance(`Failed to load eager image: ${img.src}`, 'error');
        }, { once: true });
      }
    });

    logPerformance('Critical resource prefetching initialized');

  } catch (error) {
    logPerformance(`Error prefetching critical resources: ${error.message}`, 'error');
    console.error('Prefetch error:', error);
  }
}

/**
 * Monitor Core Web Vitals
 */
function monitorCoreWebVitals() {
  try {
    if (!window.performance) {
      logPerformance('Performance API not available for Core Web Vitals', 'warn');
      return;
    }

    // Monitor Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          const lcp = lastEntry.renderTime || lastEntry.loadTime;

          logPerformance(`LCP: ${lcp.toFixed(2)}ms`);

          if (lcp > 2500) {
            logPerformance(`LCP exceeds threshold: ${lcp.toFixed(2)}ms > 2500ms`, 'warn');
          }
        });

        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (error) {
        logPerformance(`LCP monitoring error: ${error.message}`, 'warn');
      }

      // Monitor First Input Delay (FID)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            const fid = entry.processingStart - entry.startTime;
            logPerformance(`FID: ${fid.toFixed(2)}ms`);

            if (fid > 100) {
              logPerformance(`FID exceeds threshold: ${fid.toFixed(2)}ms > 100ms`, 'warn');
            }
          });
        });

        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (error) {
        logPerformance(`FID monitoring error: ${error.message}`, 'warn');
      }

      // Monitor Cumulative Layout Shift (CLS)
      try {
        let clsScore = 0;
        const clsObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            if (!entry.hadRecentInput) {
              clsScore += entry.value;
              logPerformance(`CLS: ${clsScore.toFixed(4)}`);

              if (clsScore > 0.1) {
                logPerformance(`CLS exceeds threshold: ${clsScore.toFixed(4)} > 0.1`, 'warn');
              }
            }
          });
        });

        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (error) {
        logPerformance(`CLS monitoring error: ${error.message}`, 'warn');
      }

      logPerformance('Core Web Vitals monitoring initialized');
    }

  } catch (error) {
    logPerformance(`Error monitoring Core Web Vitals: ${error.message}`, 'error');
    console.error('Core Web Vitals monitoring error:', error);
  }
}

/**
 * Initialize performance optimizations
 */
export function initPerformance() {
  try {
    logPerformance('Initializing performance module');

    // Initialize WebP support check
    checkWebPSupport().catch(error => {
      logPerformance(`WebP check error: ${error.message}`, 'error');
    });

    // Initialize lazy loading
    initLazyLoading();

    // Prefetch critical resources
    prefetchCriticalResources();

    // Monitor Core Web Vitals
    monitorCoreWebVitals();

    logPerformance('Performance module initialized successfully');

  } catch (error) {
    logPerformance(`Error initializing performance module: ${error.message}`, 'error');
    console.error('Performance module initialization error:', error);
    throw error;
  }
}

/**
 * Export for testing and configuration
 */
export { PERFORMANCE_CONFIG, checkWebPSupport };
