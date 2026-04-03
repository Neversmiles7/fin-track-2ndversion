/**
 * Register Page Module
 * Handles registration form validation and submission
 */

const RegisterPage = {
  form: null,
  nameInput: null,
  emailInput: null,
  passwordInput: null,
  confirmPasswordInput: null,
  submitBtn: null,

  /**
   * Initialize register page
   */
  init() {
    // Check if already authenticated
    if (AuthService.isAuthenticated()) {
      window.location.href = 'dashboard.html';
      return;
    }

    // Get DOM elements
    this.form = document.getElementById('registerForm');
    this.nameInput = document.getElementById('name');
    this.emailInput = document.getElementById('email');
    this.passwordInput = document.getElementById('password');
    this.confirmPasswordInput = document.getElementById('confirmPassword');
    this.submitBtn = document.getElementById('submitBtn');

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
    this.nameInput.addEventListener('blur', () => this.validateName());
    this.emailInput.addEventListener('blur', () => this.validateEmail());
    this.passwordInput.addEventListener('blur', () => this.validatePassword());
    this.confirmPasswordInput.addEventListener('blur', () => this.validateConfirmPassword());

    // Clear errors on input
    this.nameInput.addEventListener('input', () => this.clearError('name'));
    this.emailInput.addEventListener('input', () => this.clearError('email'));
    this.passwordInput.addEventListener('input', () => {
      this.clearError('password');
      this.validateConfirmPassword(); // Re-validate confirm when password changes
    });
    this.confirmPasswordInput.addEventListener('input', () => this.clearError('confirmPassword'));

    // Toggle password visibility
    document.getElementById('togglePassword').addEventListener('click', () => 
      this.togglePassword('password')
    );
    document.getElementById('toggleConfirmPassword').addEventListener('click', () => 
      this.togglePassword('confirmPassword')
    );
  },

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  async handleSubmit(e) {
    e.preventDefault();

    // Validate all fields
    const isNameValid = this.validateName();
    const isEmailValid = this.validateEmail();
    const isPasswordValid = this.validatePassword();
    const isConfirmValid = this.validateConfirmPassword();

    if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
      return;
    }

    // Set loading state
    this.setLoading(true);

    try {
      // Attempt registration
      const result = await AuthService.register({
        name: this.nameInput.value,
        email: this.emailInput.value,
        password: this.passwordInput.value
      });

      // Success - user is automatically logged in
      Toast.success('Добро пожаловать!', 'Аккаунт успешно создан');
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 500);

    } catch (error) {
      // Show error
      Toast.error('Ошибка регистрации', error.message);
      this.setLoading(false);
    }
  },

  /**
   * Validate name field
   * @returns {boolean} Validation result
   */
  validateName() {
    const name = this.nameInput.value.trim();

    if (!name) {
      this.showError('name', 'Введите имя');
      return false;
    }

    if (name.length < 2) {
      this.showError('name', 'Имя должно содержать минимум 2 символа');
      return false;
    }

    this.clearError('name');
    return true;
  },

  /**
   * Validate email field
   * @returns {boolean} Validation result
   */
  validateEmail() {
    const email = this.emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      this.showError('email', 'Введите email');
      return false;
    }

    if (!emailRegex.test(email)) {
      this.showError('email', 'Введите корректный email');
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

    if (password.length < 6) {
      this.showError('password', 'Пароль должен содержать минимум 6 символов');
      return false;
    }

    this.clearError('password');
    return true;
  },

  /**
   * Validate confirm password field
   * @returns {boolean} Validation result
   */
  validateConfirmPassword() {
    const password = this.passwordInput.value;
    const confirmPassword = this.confirmPasswordInput.value;

    if (!confirmPassword) {
      this.showError('confirmPassword', 'Подтвердите пароль');
      return false;
    }

    if (password !== confirmPassword) {
      this.showError('confirmPassword', 'Пароли не совпадают');
      return false;
    }

    this.clearError('confirmPassword');
    return true;
  },

  /**
   * Toggle password visibility
   * @param {string} field - Field name (password or confirmPassword)
   */
  togglePassword(field) {
    const input = field === 'password' ? this.passwordInput : this.confirmPasswordInput;
    const type = input.type === 'password' ? 'text' : 'password';
    input.type = type;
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
  document.addEventListener('DOMContentLoaded', () => RegisterPage.init());
} else {
  RegisterPage.init();
}
