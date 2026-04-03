/**
 * Formatter Helper Module
 * Utility functions for formatting numbers, dates, currency
 */

const Formatter = {
  /**
   * Format number as Russian Rubles
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  },

  /**
   * Format number with thousands separator
   * @param {number} num - Number to format
   * @returns {string} Formatted number string
   */
  formatNumber(num) {
    return new Intl.NumberFormat('ru-RU').format(num);
  },

  /**
   * Format date to Russian locale
   * @param {Date|string|number} date - Date to format
   * @param {Object} options - Intl.DateTimeFormat options
   * @returns {string} Formatted date string
   */
  formatDate(date, options = {}) {
    const defaultOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    };
    
    const mergedOptions = { ...defaultOptions, ...options };
    const dateObj = this.toDate(date);
    
    if (!dateObj) return '';
    
    return dateObj.toLocaleDateString('ru-RU', mergedOptions);
  },

  /**
   * Format date to short Russian format
   * @param {Date|string|number} date - Date to format
   * @returns {string} Short formatted date (DD.MM.YYYY)
   */
  formatDateShort(date) {
    const dateObj = this.toDate(date);
    if (!dateObj) return '';
    
    return dateObj.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  },

  /**
   * Format date for input field (YYYY-MM-DD)
   * @param {Date|string|number} date - Date to format
   * @returns {string} ISO date string
   */
  formatDateInput(date) {
    const dateObj = this.toDate(date);
    if (!dateObj) return '';
    
    return dateObj.toISOString().split('T')[0];
  },

  /**
   * Convert various date formats to Date object
   * @param {Date|string|number} date - Date to convert
   * @returns {Date|null} Date object or null
   */
  toDate(date) {
    if (!date) return null;
    
    if (date instanceof Date) {
      return isNaN(date.getTime()) ? null : date;
    }
    
    if (typeof date === 'string') {
      // Try parsing YYYY-MM-DD format first
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const [year, month, day] = date.split('-').map(Number);
        return new Date(year, month - 1, day);
      }
      const parsed = new Date(date);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    
    if (typeof date === 'number') {
      const parsed = new Date(date);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    
    return null;
  },

  /**
   * Get current month in YYYY-MM format
   * @returns {string} Current month string
   */
  getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  },

  /**
   * Get month name from YYYY-MM string
   * @param {string} monthStr - Month string (YYYY-MM) or month number
   * @returns {string} Month name in Russian
   */
  getMonthName(monthStr) {
    // Handle both YYYY-MM format and just month number
    let year, month;
    if (monthStr.includes('-')) {
      [year, month] = monthStr.split('-').map(Number);
    } else {
      year = new Date().getFullYear();
      month = parseInt(monthStr, 10);
    }
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
  },

  /**
   * Get all month names in Russian
   * @returns {string[]} Array of month names
   */
  getMonthNames() {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date(2024, i);
      months.push(date.toLocaleDateString('ru-RU', { month: 'long' }));
    }
    return months;
  },

  /**
   * Generate array of last N months
   * @param {number} count - Number of months
   * @returns {string[]} Array of YYYY-MM strings
   */
  getLastMonths(count) {
    const months = [];
    const now = new Date();
    
    for (let i = count - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      months.push(`${year}-${month}`);
    }
    
    return months;
  },

  /**
   * Truncate text with ellipsis
   * @param {string} text - Text to truncate
   * @param {number} maxLength - Maximum length
   * @returns {string} Truncated text
   */
  truncate(text, maxLength = 50) {
    if (!text || text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '…';
  },

  /**
   * Get initials from name
   * @param {string} name - Full name
   * @returns {string} Initials (max 2 characters)
   */
  getInitials(name) {
    if (!name) return '?';
    
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  },

  /**
   * Calculate percentage
   * @param {number} value - Current value
   * @param {number} total - Total value
   * @returns {number} Percentage (0-100)
   */
  calculatePercentage(value, total) {
    if (!total || total === 0) return 0;
    return Math.min(100, Math.max(0, (value / total) * 100));
  }
};
