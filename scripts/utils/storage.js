/**
 * Storage Helper Module
 * Centralized localStorage abstraction for easy backend migration
 */

const StorageHelper = {
  /**
   * Get item from localStorage with JSON parsing
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if not found
   * @returns {*} Parsed value or default
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`StorageHelper.get error for key "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * Set item in localStorage with JSON serialization
   * @param {string} key - Storage key
   * @param {*} value - Value to store
   * @returns {boolean} Success status
   */
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`StorageHelper.set error for key "${key}":`, error);
      return false;
    }
  },

  /**
   * Remove item from localStorage
   * @param {string} key - Storage key
   * @returns {boolean} Success status
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`StorageHelper.remove error for key "${key}":`, error);
      return false;
    }
  },

  /**
   * Clear all storage or specific prefix
   * @param {string} prefix - Optional prefix to clear only related keys
   * @returns {boolean} Success status
   */
  clear(prefix = null) {
    try {
      if (prefix) {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(prefix)) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
      } else {
        localStorage.clear();
      }
      return true;
    } catch (error) {
      console.error('StorageHelper.clear error:', error);
      return false;
    }
  },

  /**
   * Get all keys with a specific prefix
   * @param {string} prefix - Key prefix
   * @returns {string[]} Array of matching keys
   */
  getKeysByPrefix(prefix) {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }
};

// Storage keys constants for consistency
const STORAGE_KEYS = {
  AUTH_TOKEN: 'ft_auth_token',
  AUTH_USER: 'ft_auth_user',
  TRANSACTIONS: 'ft_transactions',
  CATEGORIES: 'ft_categories',
  BUDGETS: 'ft_budgets',
  SETTINGS: 'ft_settings'
};
