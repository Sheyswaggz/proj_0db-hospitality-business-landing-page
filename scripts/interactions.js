/**
 * Contact form validation, submission handling, and button morphing interactions
 * Implements comprehensive form validation, async submission, and interactive button states
 */

/**
 * Form validation patterns
 */
const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\d\s\-\(\)]+$/,
  name: /^[a-zA-Z\s\-']{2,}$/
};

/**
 * Form state management
 */
const FORM_STATES = {
  IDLE: 'idle',
  VALIDATING: 'validating',
  SUBMITTING: 'submitting',
  SUCCESS: 'success',
  ERROR: 'error'
};

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {Object} Validation result
 */
function validateEmail(email) {
  if (!email || email.trim() === '') {
    return { valid: false, message: 'Email is required' };
  }
  if (!VALIDATION_PATTERNS.email.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate phone number (optional field)
 * @param {string} phone - Phone to validate
 * @returns {Object} Validation result
 */
function validatePhone(phone) {
  // Phone is optional, so empty is valid
  if (!phone || phone.trim() === '') {
    return { valid: true, message: '' };
  }
  if (!VALIDATION_PATTERNS.phone.test(phone)) {
    return { valid: false, message: 'Please enter a valid phone number' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate name field
 * @param {string} name - Name to validate
 * @returns {Object} Validation result
 */
function validateName(name) {
  if (!name || name.trim() === '') {
    return { valid: false, message: 'Name is required' };
  }
  if (!VALIDATION_PATTERNS.name.test(name)) {
    return { valid: false, message: 'Please enter a valid name' };
  }
  if (name.trim().length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate required text field
 * @param {string} value - Value to validate
 * @param {string} fieldName - Name of the field
 * @returns {Object} Validation result
 */
function validateRequired(value, fieldName) {
  if (!value || value.trim() === '') {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true, message: '' };
}

/**
 * Show field error
 * @param {HTMLElement} field - Input field element
 * @param {string} message - Error message
 */
function showFieldError(field, message) {
  const formGroup = field.closest('.form-group');
  if (!formGroup) return;

  // Remove existing error
  const existingError = formGroup.querySelector('.field-error');
  if (existingError) {
    existingError.remove();
  }

  // Add error class
  field.classList.add('field-invalid');
  field.setAttribute('aria-invalid', 'true');

  // Create error message
  const errorElement = document.createElement('span');
  errorElement.className = 'field-error';
  errorElement.setAttribute('role', 'alert');
  errorElement.textContent = message;
  formGroup.appendChild(errorElement);

  console.log(`Field error shown: ${field.name} - ${message}`);
}

/**
 * Clear field error
 * @param {HTMLElement} field - Input field element
 */
function clearFieldError(field) {
  const formGroup = field.closest('.form-group');
  if (!formGroup) return;

  field.classList.remove('field-invalid');
  field.setAttribute('aria-invalid', 'false');

  const errorElement = formGroup.querySelector('.field-error');
  if (errorElement) {
    errorElement.remove();
  }
}

/**
 * Validate form field
 * @param {HTMLElement} field - Field to validate
 * @returns {boolean} True if valid
 */
function validateField(field) {
  clearFieldError(field);

  let result;
  const value = field.value;
  const fieldName = field.name;

  switch (fieldName) {
  case 'name':
    result = validateName(value);
    break;
  case 'email':
    result = validateEmail(value);
    break;
  case 'phone':
    result = validatePhone(value);
    break;
  case 'subject':
    result = validateRequired(value, 'Subject');
    break;
  case 'message':
    result = validateRequired(value, 'Message');
    break;
  default:
    result = { valid: true, message: '' };
  }

  if (!result.valid) {
    showFieldError(field, result.message);
    return false;
  }

  return true;
}

/**
 * Set button state with morphing animation
 * @param {HTMLElement} button - Button element
 * @param {string} state - New state
 */
function setButtonState(button, state) {
  // Remove all state classes
  Object.values(FORM_STATES).forEach(s => {
    button.classList.remove(`btn-${s}`);
  });

  // Add new state class
  button.classList.add(`btn-${state}`);
  button.setAttribute('data-state', state);

  // Update button properties based on state
  switch (state) {
  case FORM_STATES.SUBMITTING:
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = '<span class="btn-text">Sending...</span><span class="btn-spinner" aria-hidden="true"></span>';
    console.log('Button state: submitting');
    break;

  case FORM_STATES.SUCCESS:
    button.disabled = true;
    button.innerHTML = '<span class="btn-text">Message Sent!</span><span class="btn-icon" aria-hidden="true">✓</span>';
    console.log('Button state: success');
    break;

  case FORM_STATES.ERROR:
    button.disabled = false;
    button.setAttribute('aria-busy', 'false');
    button.innerHTML = '<span class="btn-text">Try Again</span>';
    console.log('Button state: error');
    break;

  case FORM_STATES.IDLE:
  default:
    button.disabled = false;
    button.setAttribute('aria-busy', 'false');
    button.innerHTML = '<span class="btn-text">Send Message</span>';
    console.log('Button state: idle');
  }
}

/**
 * Show form feedback message
 * @param {HTMLElement} form - Form element
 * @param {string} message - Message to display
 * @param {string} type - Message type (success/error)
 */
function showFormFeedback(form, message, type) {
  // Remove existing feedback
  const existingFeedback = form.querySelector('.form-feedback');
  if (existingFeedback) {
    existingFeedback.remove();
  }

  // Create feedback element
  const feedback = document.createElement('div');
  feedback.className = `form-feedback form-feedback-${type}`;
  feedback.setAttribute('role', type === 'error' ? 'alert' : 'status');
  feedback.setAttribute('aria-live', 'polite');
  feedback.textContent = message;

  // Insert at top of form
  form.insertBefore(feedback, form.firstChild);

  // Remove after 5 seconds
  setTimeout(() => {
    feedback.remove();
  }, 5000);

  console.log(`Form feedback shown: ${type} - ${message}`);
}

/**
 * Submit form data
 * @param {FormData} formData - Form data to submit
 * @returns {Promise} Submission result
 */
async function submitFormData(formData) {
  // Simulate form submission (replace with actual endpoint)
  // For Formspree integration, use: https://formspree.io/f/YOUR_FORM_ID
  // For Netlify Forms, the form will be handled automatically

  console.log('Submitting form data:', Object.fromEntries(formData));

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Simulate success (90% success rate for demo)
  const success = Math.random() > 0.1;

  if (success) {
    return { success: true, message: 'Thank you! Your message has been sent successfully.' };
  } else {
    throw new Error('Network error: Please try again later.');
  }
}

/**
 * Handle form submission
 * @param {Event} event - Submit event
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const submitButton = form.querySelector('[type="submit"]');

  try {
    console.log('Form submission started');

    // Validate all fields
    const fields = form.querySelectorAll('input, textarea, select');
    let isValid = true;

    fields.forEach(field => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    if (!isValid) {
      console.log('Form validation failed');
      showFormFeedback(form, 'Please correct the errors above', 'error');
      return;
    }

    // Set submitting state
    setButtonState(submitButton, FORM_STATES.SUBMITTING);

    // Get form data
    const formData = new FormData(form);

    // Submit form
    const result = await submitFormData(formData);

    // Success
    setButtonState(submitButton, FORM_STATES.SUCCESS);
    showFormFeedback(form, result.message, 'success');

    // Reset form after delay
    setTimeout(() => {
      form.reset();
      setButtonState(submitButton, FORM_STATES.IDLE);
    }, 3000);

    console.log('Form submitted successfully');

  } catch (error) {
    console.error('Form submission error:', error);

    // Error state
    setButtonState(submitButton, FORM_STATES.ERROR);
    showFormFeedback(form, error.message || 'An error occurred. Please try again.', 'error');

    // Reset to idle after delay
    setTimeout(() => {
      setButtonState(submitButton, FORM_STATES.IDLE);
    }, 3000);
  }
}

/**
 * Initialize form validation and submission
 */
function initFormHandling() {
  try {
    const form = document.querySelector('.contact-form');

    if (!form) {
      console.log('Contact form not found');
      return;
    }

    console.log('Initializing form handling');

    // Prevent default HTML5 validation
    form.setAttribute('novalidate', 'true');

    // Add submit event listener
    form.addEventListener('submit', handleFormSubmit);

    // Add real-time validation on blur
    const fields = form.querySelectorAll('input, textarea, select');
    fields.forEach(field => {
      field.addEventListener('blur', () => {
        if (field.value) {
          validateField(field);
        }
      });

      // Clear error on input
      field.addEventListener('input', () => {
        if (field.classList.contains('field-invalid')) {
          clearFieldError(field);
        }
      });
    });

    console.log('Form handling initialized successfully');

  } catch (error) {
    console.error('Error initializing form handling:', error);
  }
}

/**
 * Initialize button morphing interactions
 */
function initButtonInteractions() {
  try {
    const buttons = document.querySelectorAll('.btn-primary');

    buttons.forEach(button => {
      button.addEventListener('mouseenter', function() {
        this.classList.add('btn-hover');
      });

      button.addEventListener('mouseleave', function() {
        this.classList.remove('btn-hover');
      });
    });

    console.log(`Button interactions initialized for ${buttons.length} buttons`);

  } catch (error) {
    console.error('Error initializing button interactions:', error);
  }
}

/**
 * Initialize all interaction features
 */
export function initInteractions() {
  try {
    console.log('Initializing interactions module');

    initFormHandling();
    initButtonInteractions();

    console.log('Interactions module initialized successfully');

  } catch (error) {
    console.error('Fatal error in interactions module:', error);
  }
}

// Auto-initialize if not using module system
if (typeof module === 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractions);
  } else {
    initInteractions();
  }
}
