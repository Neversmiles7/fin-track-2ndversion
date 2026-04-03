/**
 * Login Page Module
 * Handles login form validation and submission
 */

const LoginPage = {
  form: null,
  emailInput: null,
  passwordInput: null,
  submitBtn: null,
  togglePasswordBtn: null,

  /**
   * Initialize login page
   */
  init() {
    // Check if already authenticated
    if (AuthService.isAuthenticated()) {
      window.location.href = 'dashboard.html';
      return;
    }

    // Get DOM elements
    this.form = document.getElementById('loginForm');
    this.emailInput = document.getElementById('email');
    this.passwordInput = document.getElementById('password');
    this.submitBtn = document.getElementById('submitBtn');
    this.togglePasswordBtn = document.getElementById('togglePassword');

    // Bind events
    this.bindEvents();
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Form submit
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));

    // Input validation on blur
    this.emailInput.addEventListener('blur', () => this.validateEmail());
    this.passwordInput.addEventListener('blur', () => this.validatePassword());

    // Clear errors on input
    this.emailInput.addEventListener('input', () => this.clearError('email'));
    this.passwordInput.addEventListener('input', () => this.clearError('password'));

    // Toggle password visibility
    this.togglePasswordBtn.addEventListener('click', () => this.togglePassword());
  },

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  async handleSubmit(e) {
    e.preventDefault();

    // Validate all fields
    const isEmailValid = this.validateEmail();
    const isPasswordValid = this.validatePassword();

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    // Set loading state
    this.setLoading(true);

    try {
      // Attempt login
      const result = await AuthService.login({
        email: this.emailInput.value,
        password: this.passwordInput.value
      });

      // Success
      Toast.success('С возвращением!', result.message);
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 500);

    } catch (error) {
      // Show error
      Toast.error('Ошибка входа', error.message);
      this.setLoading(false);
    }
  },

  /**
   * Validate email field
   * @returns {boolean} Validation result
   */
  validateEmail() {
    const email = this.emailInput.value.trim();
    const result = AuthService.validateLogin({ email, password: this.passwordInput.value });

    if (!result.valid && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.showError('email', 'Введите корректный email');
      return false;
    }

    if (!email) {
      this.showError('email', 'Введите email');
      return false;
    }

    this.clearError('email');
    return true;
  },

  /**
   * Validate password field
   * @returns {boolean} Validation result
   */
  validatePassword() {
    const password = this.passwordInput.value;

    if (!password) {
      this.showError('password', 'Введите пароль');
      return false;
    }

    this.clearError('password');
    return true;
  },

  /**
   * Toggle password visibility
   */
  togglePassword() {
    const type = this.passwordInput.type === 'password' ? 'text' : 'password';
    this.passwordInput.type = type;
    
    // Update icon
    this.togglePasswordBtn.innerHTML = type === 'password' 
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
           <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
           <circle cx="12" cy="12" r="3"/>
         </svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
           <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
           <line x1="1" y1="1" x2="23" y2="23"/>
         </svg>`;
  },

  /**
   * Set loading state on button
   * @param {boolean} isLoading - Loading state
   */
  setLoading(isLoading) {
    if (isLoading) {
      this.submitBtn.classList.add('btn-loading');
      this.submitBtn.disabled = true;
    } else {
      this.submitBtn.classList.remove('btn-loading');
      this.submitBtn.disabled = false;
    }
  },

  /**
   * Show error message for a field
   * @param {string} field - Field name
   * @param {string} message - Error message
   */
  showError(field, message) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`${field}Error`);
    
    if (input) input.classList.add('error');
    if (errorEl) errorEl.textContent = message;
  },

  /**
   * Clear error message for a field
   * @param {string} field - Field name
   */
  clearError(field) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`${field}Error`);
    
    if (input) input.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
  }
};

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => LoginPage.init());
} else {
  LoginPage.init();
}
