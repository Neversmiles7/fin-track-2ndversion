/**
 * Auth Service Module
 * Handles authentication state, login, register, logout
 * Mock implementation using localStorage - ready for backend integration
 */

const AuthService = {
  // Current authenticated user
  currentUser: null,
  
  // Auth token (mock)
  authToken: null,

  /**
   * Initialize auth service and check existing session
   */
  init() {
    this.authToken = StorageHelper.get(STORAGE_KEYS.AUTH_TOKEN);
    this.currentUser = StorageHelper.get(STORAGE_KEYS.AUTH_USER);
    
    // Validate session exists
    if (this.authToken && this.currentUser) {
      return true;
    }
    
    // Clear invalid session
    this.clearAuth();
    return false;
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return !!(this.authToken && this.currentUser);
  },

  /**
   * Get current user
   * @returns {Object|null} Current user object
   */
  getUser() {
    return this.currentUser;
  },

  /**
   * Register new user (mock implementation)
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User name
   * @param {string} userData.email - User email
   * @param {string} userData.password - User password
   * @returns {Promise<Object>} Registration result
   */
  async register({ name, email, password }) {
    // Simulate API delay
    await this.simulateDelay(800);

    // Validate input
    const validation = this.validateRegistration({ name, email, password });
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    // Get existing users
    const users = this.getUsers();

    // Check if email already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Пользователь с таким email уже существует');
    }

    // Create new user
    const newUser = {
      id: this.generateId(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password, // In real app, this would be hashed
      createdAt: new Date().toISOString()
    };

    // Save user
    users.push(newUser);
    StorageHelper.set(STORAGE_KEYS.USERS || 'ft_users', users);

    // Auto login after registration
    await this.login({ email, password });

    return {
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
      message: 'Регистрация успешна'
    };
  },

  /**
   * Login user (mock implementation)
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @returns {Promise<Object>} Login result
   */
  async login({ email, password }) {
    // Simulate API delay
    await this.simulateDelay(600);

    // Validate input
    if (!email || !password) {
      throw new Error('Введите email и пароль');
    }

    // Get users
    const users = this.getUsers();

    // Find user
    const user = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    // Check password
    if (user.password !== password) {
      throw new Error('Неверный email или пароль');
    }

    // Generate mock token
    const token = this.generateToken(user.id);

    // Store auth state
    this.authToken = token;
    this.currentUser = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    StorageHelper.set(STORAGE_KEYS.AUTH_TOKEN, token);
    StorageHelper.set(STORAGE_KEYS.AUTH_USER, this.currentUser);

    return {
      user: this.currentUser,
      message: 'Вход выполнен успешно'
    };
  },

  /**
   * Logout current user
   */
  logout() {
    this.clearAuth();
    window.location.href = 'login.html';
  },

  /**
   * Clear authentication state
   */
  clearAuth() {
    this.authToken = null;
    this.currentUser = null;
    StorageHelper.remove(STORAGE_KEYS.AUTH_TOKEN);
    StorageHelper.remove(STORAGE_KEYS.AUTH_USER);
  },

  /**
   * Get all users from storage
   * @returns {Array} Array of users
   */
  getUsers() {
    return StorageHelper.get('ft_users', []);
  },

  /**
   * Validate registration data
   * @param {Object} data - Registration data
   * @returns {Object} Validation result
   */
  validateRegistration({ name, email, password }) {
    if (!name || name.trim().length < 2) {
      return { valid: false, message: 'Имя должно содержать минимум 2 символа' };
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { valid: false, message: 'Введите корректный email' };
    }

    if (!password || password.length < 6) {
      return { valid: false, message: 'Пароль должен содержать минимум 6 символов' };
    }

    return { valid: true };
  },

  /**
   * Validate login data
   * @param {Object} data - Login data
   * @returns {Object} Validation result
   */
  validateLogin({ email, password }) {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { valid: false, message: 'Введите корректный email' };
    }

    if (!password) {
      return { valid: false, message: 'Введите пароль' };
    }

    return { valid: true };
  },

  /**
   * Generate unique ID
   * @returns {string} Unique ID
   */
  generateId() {
    return `usr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Generate mock auth token
   * @param {string} userId - User ID
   * @returns {string} Mock token
   */
  generateToken(userId) {
    return `tok_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
  },

  /**
   * Simulate API delay
   * @param {number} ms - Delay in milliseconds
   * @returns {Promise} Promise that resolves after delay
   */
  simulateDelay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};

// Initialize on load
AuthService.init();
