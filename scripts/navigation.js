/**
 * Mobile menu toggle and smooth scroll navigation functionality
 * Implements responsive navigation, smooth scrolling, and keyboard navigation support
 */

/**
 * Navigation state
 */
let mobileMenuOpen = false;

/**
 * Toggle mobile menu
 * @param {HTMLElement} menuButton - Menu toggle button
 * @param {HTMLElement} navMenu - Navigation menu
 */
function toggleMobileMenu(menuButton, navMenu) {
  mobileMenuOpen = !mobileMenuOpen;

  // Update ARIA states
  menuButton.setAttribute('aria-expanded', mobileMenuOpen.toString());
  navMenu.setAttribute('aria-hidden', (!mobileMenuOpen).toString());

  // Update classes
  if (mobileMenuOpen) {
    navMenu.classList.add('nav-menu-open');
    menuButton.classList.add('menu-button-open');
    document.body.classList.add('menu-open');

    // Trap focus in menu
    trapFocus(navMenu);

    console.log('Mobile menu opened');
  } else {
    navMenu.classList.remove('nav-menu-open');
    menuButton.classList.remove('menu-button-open');
    document.body.classList.remove('menu-open');

    console.log('Mobile menu closed');
  }
}

/**
 * Trap focus within an element
 * @param {HTMLElement} element - Element to trap focus in
 */
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );

  if (focusableElements.length === 0) return;

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  element.addEventListener('keydown', function handleTabKey(e) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  });
}

/**
 * Close mobile menu when clicking outside
 * @param {Event} event - Click event
 * @param {HTMLElement} navMenu - Navigation menu
 * @param {HTMLElement} menuButton - Menu toggle button
 */
function handleOutsideClick(event, navMenu, menuButton) {
  if (mobileMenuOpen && !navMenu.contains(event.target) && !menuButton.contains(event.target)) {
    toggleMobileMenu(menuButton, navMenu);
  }
}

/**
 * Initialize mobile menu toggle
 */
function initMobileMenu() {
  try {
    const navMenu = document.querySelector('.nav-menu');
    let menuButton = document.querySelector('.menu-toggle');

    if (!navMenu) {
      console.log('Navigation menu not found');
      return;
    }

    // Create mobile menu button if it doesn't exist
    if (!menuButton) {
      const nav = document.querySelector('nav');
      if (!nav) return;

      menuButton = document.createElement('button');
      menuButton.className = 'menu-toggle';
      menuButton.setAttribute('aria-label', 'Toggle navigation menu');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-controls', 'nav-menu');
      menuButton.innerHTML = `
        <span class="menu-icon" aria-hidden="true">
          <span class="menu-line"></span>
          <span class="menu-line"></span>
          <span class="menu-line"></span>
        </span>
      `;

      // Insert button before nav menu
      const navContainer = document.querySelector('.nav-container');
      if (navContainer) {
        navContainer.insertBefore(menuButton, navMenu);
      }

      console.log('Mobile menu button created');
    }

    // Set menu ID for ARIA
    navMenu.id = 'nav-menu';
    navMenu.setAttribute('aria-hidden', 'true');

    // Toggle menu on button click
    menuButton.addEventListener('click', () => {
      toggleMobileMenu(menuButton, navMenu);
    });

    // Close menu on outside click
    document.addEventListener('click', (event) => {
      handleOutsideClick(event, navMenu, menuButton);
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        toggleMobileMenu(menuButton, navMenu);
        menuButton.focus();
      }
    });

    // Close menu when navigation link is clicked
    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (mobileMenuOpen) {
          toggleMobileMenu(menuButton, navMenu);
        }
      });
    });

    // Close menu on window resize to desktop size
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth >= 768 && mobileMenuOpen) {
          toggleMobileMenu(menuButton, navMenu);
        }
      }, 250);
    });

    console.log('Mobile menu initialized successfully');

  } catch (error) {
    console.error('Error initializing mobile menu:', error);
  }
}

/**
 * Smooth scroll to target element
 * @param {string} targetId - ID of target element
 * @param {number} offset - Offset from top in pixels
 */
function smoothScrollTo(targetId, offset = 80) {
  try {
    const target = document.querySelector(targetId);

    if (!target) {
      console.warn(`Scroll target not found: ${targetId}`);
      return;
    }

    // Calculate position
    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

    // Check for smooth scroll support
    if ('scrollBehavior' in document.documentElement.style) {
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    } else {
      // Fallback for browsers without smooth scroll
      window.scrollTo(0, targetPosition);
    }

    // Update focus for accessibility
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });

    console.log(`Smooth scrolled to: ${targetId}`);

  } catch (error) {
    console.error('Error during smooth scroll:', error);
  }
}

/**
 * Initialize smooth scroll navigation
 */
function initSmoothScroll() {
  try {
    // Select all internal anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    if (anchorLinks.length === 0) {
      console.log('No internal anchor links found');
      return;
    }

    console.log(`Initializing smooth scroll for ${anchorLinks.length} links`);

    anchorLinks.forEach(link => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href');

        // Skip if href is just '#'
        if (href === '#' || !href) return;

        event.preventDefault();

        // Smooth scroll to target
        smoothScrollTo(href);

        // Update URL without jumping
        if (history.pushState) {
          history.pushState(null, '', href);
        }
      });
    });

    console.log('Smooth scroll initialized successfully');

  } catch (error) {
    console.error('Error initializing smooth scroll:', error);
  }
}

/**
 * Update active navigation link based on scroll position
 */
function updateActiveNavLink() {
  try {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        // Remove active from all links
        navLinks.forEach(link => {
          link.removeAttribute('aria-current');
          link.classList.remove('active');
        });

        // Add active to current section link
        const activeLink = document.querySelector(`.nav-menu a[href="#${sectionId}"]`);
        if (activeLink) {
          activeLink.setAttribute('aria-current', 'page');
          activeLink.classList.add('active');
        }
      }
    });

  } catch (error) {
    console.error('Error updating active nav link:', error);
  }
}

/**
 * Initialize active link tracking
 */
function initActiveLinkTracking() {
  try {
    // Update on scroll with throttling
    let scrollTimer;
    window.addEventListener('scroll', () => {
      if (scrollTimer) {
        window.cancelAnimationFrame(scrollTimer);
      }
      scrollTimer = window.requestAnimationFrame(() => {
        updateActiveNavLink();
      });
    });

    // Initial update
    updateActiveNavLink();

    console.log('Active link tracking initialized');

  } catch (error) {
    console.error('Error initializing active link tracking:', error);
  }
}

/**
 * Handle keyboard navigation
 */
function initKeyboardNavigation() {
  try {
    const navLinks = document.querySelectorAll('.nav-menu a');

    navLinks.forEach(link => {
      link.addEventListener('keydown', (event) => {
        // Handle Enter and Space keys
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          link.click();
        }
      });
    });

    console.log('Keyboard navigation initialized');

  } catch (error) {
    console.error('Error initializing keyboard navigation:', error);
  }
}

/**
 * Initialize all navigation features
 */
export function initNavigation() {
  try {
    console.log('Initializing navigation module');

    initMobileMenu();
    initSmoothScroll();
    initActiveLinkTracking();
    initKeyboardNavigation();

    console.log('Navigation module initialized successfully');

  } catch (error) {
    console.error('Fatal error in navigation module:', error);
  }
}

// Auto-initialize if not using module system
if (typeof module === 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
}
