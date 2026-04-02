/**
 * Data Service Module
 * Handles CRUD operations for transactions, categories, and budgets
 * Mock implementation using localStorage - ready for backend integration
 */

const DataService = {
  // Default categories
  defaultCategories: [
    { id: 'cat_food', name: 'Еда', icon: '🍔', type: 'expense' },
    { id: 'cat_transport', name: 'Транспорт / Такси', icon: '🚕', type: 'expense' },
    { id: 'cat_fuel', name: 'Бензин', icon: '⛽', type: 'expense' },
    { id: 'cat_pharmacy', name: 'Аптека', icon: '💊', type: 'expense' },
    { id: 'cat_salary', name: 'Зарплата', icon: '💰', type: 'income' },
    { id: 'cat_other_income', name: 'Другой доход', icon: '📈', type: 'income' },
    { id: 'cat_other_expense', name: 'Другой расход', icon: '📉', type: 'expense' }
  ],

  /**
   * Initialize data service with default data if needed
   */
  init() {
    // Initialize categories if not exists
    const categories = this.getCategories();
    if (!categories || categories.length === 0) {
      this.setCategories(this.defaultCategories);
    }
  },

  /* ==================== TRANSACTIONS ==================== */

  /**
   * Get all transactions for current user
   * @param {Object} filters - Optional filters
   * @returns {Array} Array of transactions
   */
  getTransactions(filters = {}) {
    const transactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    const userId = AuthService.getUser()?.id;

    let result = transactions.filter(t => t.userId === userId);

    // Apply filters
    if (filters.type) {
      result = result.filter(t => t.type === filters.type);
    }

    if (filters.category) {
      result = result.filter(t => t.category === filters.category);
    }

    if (filters.month) {
      const [year, month] = filters.month.split('-').map(Number);
      result = result.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getFullYear() === year && tDate.getMonth() + 1 === month;
      });
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      result = result.filter(t => new Date(t.date) >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      result = result.filter(t => new Date(t.date) <= endDate);
    }

    // Sort by date descending
    result.sort((a, b) => new Date(b.date) - new Date(a.date));

    return result;
  },

  /**
   * Get single transaction by ID
   * @param {string} id - Transaction ID
   * @returns {Object|null} Transaction or null
   */
  getTransaction(id) {
    const transactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    return transactions.find(t => t.id === id) || null;
  },

  /**
   * Create new transaction
   * @param {Object} data - Transaction data
   * @returns {Object} Created transaction
   */
  createTransaction(data) {
    const transactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    
    const transaction = {
      id: this.generateId('txn'),
      userId: AuthService.getUser().id,
      type: data.type, // 'income' | 'expense'
      amount: parseFloat(data.amount),
      category: data.category,
      title: data.title?.trim() || '',
      description: data.description?.trim() || '',
      date: data.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    transactions.push(transaction);
    StorageHelper.set(STORAGE_KEYS.TRANSACTIONS, transactions);

    return transaction;
  },

  /**
   * Update existing transaction
   * @param {string} id - Transaction ID
   * @param {Object} data - Updated data
   * @returns {Object|null} Updated transaction or null
   */
  updateTransaction(id, data) {
    const transactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) return null;

    const updated = {
      ...transactions[index],
      ...data,
      amount: data.amount ? parseFloat(data.amount) : transactions[index].amount,
      title: data.title !== undefined ? data.title.trim() : transactions[index].title,
      description: data.description !== undefined ? data.description.trim() : transactions[index].description,
      updatedAt: new Date().toISOString()
    };

    transactions[index] = updated;
    StorageHelper.set(STORAGE_KEYS.TRANSACTIONS, transactions);

    return updated;
  },

  /**
   * Delete transaction
   * @param {string} id - Transaction ID
   * @returns {boolean} Success status
   */
  deleteTransaction(id) {
    const transactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    const filtered = transactions.filter(t => t.id !== id);

    if (filtered.length === transactions.length) return false;

    StorageHelper.set(STORAGE_KEYS.TRANSACTIONS, filtered);
    return true;
  },

  /* ==================== CATEGORIES ==================== */

  /**
   * Get all categories
   * @returns {Array} Array of categories
   */
  getCategories() {
    return StorageHelper.get(STORAGE_KEYS.CATEGORIES, [...this.defaultCategories]);
  },

  /**
   * Get category by ID
   * @param {string} id - Category ID
   * @returns {Object|null} Category or null
   */
  getCategory(id) {
    const categories = this.getCategories();
    return categories.find(c => c.id === id) || null;
  },

  /**
   * Set all categories (internal use)
   * @param {Array} categories - Categories to save
   */
  setCategories(categories) {
    StorageHelper.set(STORAGE_KEYS.CATEGORIES, categories);
  },

  /**
   * Create new category
   * @param {Object} data - Category data
   * @returns {Object} Created category
   */
  createCategory(data) {
    const categories = this.getCategories();

    const category = {
      id: this.generateId('cat'),
      name: data.name.trim(),
      icon: data.icon || '📁',
      type: data.type || 'expense',
      isCustom: true,
      createdAt: new Date().toISOString()
    };

    categories.push(category);
    this.setCategories(categories);

    return category;
  },

  /**
   * Update existing category
   * @param {string} id - Category ID
   * @param {Object} data - Updated data
   * @returns {Object|null} Updated category or null
   */
  updateCategory(id, data) {
    const categories = this.getCategories();
    const index = categories.findIndex(c => c.id === id);

    if (index === -1) return null;

    // Don't allow modifying default categories
    if (!categories[index].isCustom) {
      throw new Error('Нельзя изменять системные категории');
    }

    const updated = {
      ...categories[index],
      name: data.name !== undefined ? data.name.trim() : categories[index].name,
      icon: data.icon !== undefined ? data.icon : categories[index].icon,
      updatedAt: new Date().toISOString()
    };

    categories[index] = updated;
    this.setCategories(categories);

    return updated;
  },

  /**
   * Delete category
   * @param {string} id - Category ID
   * @returns {boolean} Success status
   */
  deleteCategory(id) {
    const categories = this.getCategories();
    const category = categories.find(c => c.id === id);

    if (!category) return false;

    // Don't allow deleting default categories
    if (!category.isCustom) {
      throw new Error('Нельзя удалять системные категории');
    }

    const filtered = categories.filter(c => c.id !== id);
    this.setCategories(filtered);

    return true;
  },

  /* ==================== BUDGETS ==================== */

  /**
   * Get all budgets for current user
   * @returns {Array} Array of budgets
   */
  getBudgets() {
    const budgets = StorageHelper.get(STORAGE_KEYS.BUDGETS, []);
    const userId = AuthService.getUser()?.id;
    return budgets.filter(b => b.userId === userId);
  },

  /**
   * Get budget by category
   * @param {string} categoryId - Category ID
   * @returns {Object|null} Budget or null
   */
  getBudgetByCategory(categoryId) {
    const budgets = this.getBudgets();
    return budgets.find(b => b.category === categoryId) || null;
  },

  /**
   * Create/update budget
   * @param {Object} data - Budget data
   * @returns {Object} Created/updated budget
   */
  saveBudget(data) {
    const budgets = StorageHelper.get(STORAGE_KEYS.BUDGETS, []);
    const userId = AuthService.getUser().id;
    
    // Find existing budget for this category
    const existingIndex = budgets.findIndex(
      b => b.userId === userId && b.category === data.category
    );

    const budget = {
      id: existingIndex >= 0 ? budgets[existingIndex].id : this.generateId('bud'),
      userId: userId,
      category: data.category,
      amount: parseFloat(data.amount),
      month: data.month || Formatter.getCurrentMonth(),
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      budgets[existingIndex] = budget;
    } else {
      budget.createdAt = new Date().toISOString();
      budgets.push(budget);
    }

    StorageHelper.set(STORAGE_KEYS.BUDGETS, budgets);
    return budget;
  },

  /**
   * Delete budget
   * @param {string} id - Budget ID
   * @returns {boolean} Success status
   */
  deleteBudget(id) {
    const budgets = StorageHelper.get(STORAGE_KEYS.BUDGETS, []);
    const filtered = budgets.filter(b => b.id !== id);

    if (filtered.length === budgets.length) return false;

    StorageHelper.set(STORAGE_KEYS.BUDGETS, filtered);
    return true;
  },

  /* ==================== ANALYTICS ==================== */

  /**
   * Get summary statistics
   * @param {Object} filters - Optional filters
   * @returns {Object} Summary data
   */
  getSummary(filters = {}) {
    const transactions = this.getTransactions(filters);

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    const categories = this.getCategories();
    const categoryCount = categories.length;

    return {
      balance,
      income,
      expense,
      categoryCount,
      transactionCount: transactions.length
    };
  },

  /**
   * Get spending by category
   * @param {Object} filters - Optional filters
   * @returns {Array} Array of {category, amount, percentage}
   */
  getSpendingByCategory(filters = {}) {
    const transactions = this.getTransactions({ ...filters, type: 'expense' });
    const categories = this.getCategories();

    const spending = {};

    transactions.forEach(t => {
      if (!spending[t.category]) {
        spending[t.category] = 0;
      }
      spending[t.category] += t.amount;
    });

    const total = Object.values(spending).reduce((sum, amount) => sum + amount, 0);

    return Object.entries(spending)
      .map(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        return {
          categoryId,
          categoryName: category?.name || 'Неизвестно',
          icon: category?.icon || '📁',
          amount,
          percentage: total > 0 ? (amount / total) * 100 : 0
        };
      })
      .sort((a, b) => b.amount - a.amount);
  },

  /**
   * Get monthly trend data
   * @param {number} months - Number of months to include
   * @returns {Array} Array of monthly data
   */
  getMonthlyTrend(months = 6) {
    const monthLabels = Formatter.getLastMonths(months);
    const allTransactions = StorageHelper.get(STORAGE_KEYS.TRANSACTIONS, []);
    const userId = AuthService.getUser()?.id;

    const userTransactions = allTransactions.filter(t => t.userId === userId);

    return monthLabels.map(month => {
      const [year, monthNum] = month.split('-').map(Number);
      
      const monthTransactions = userTransactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getFullYear() === year && tDate.getMonth() + 1 === monthNum;
      });

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        month,
        label: Formatter.getMonthName(month),
        income,
        expense,
        balance: income - expense
      };
    });
  },

  /* ==================== UTILITIES ==================== */

  /**
   * Generate unique ID with prefix
   * @param {string} prefix - ID prefix
   * @returns {string} Unique ID
   */
  generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Validate transaction data
   * @param {Object} data - Transaction data
   * @returns {Object} Validation result
   */
  validateTransaction(data) {
    if (!data.type || !['income', 'expense'].includes(data.type)) {
      return { valid: false, message: 'Неверный тип операции' };
    }

    if (!data.amount || isNaN(parseFloat(data.amount)) || parseFloat(data.amount) <= 0) {
      return { valid: false, message: 'Введите корректную сумму' };
    }

    if (!data.category) {
      return { valid: false, message: 'Выберите категорию' };
    }

    if (!data.date) {
      return { valid: false, message: 'Выберите дату' };
    }

    return { valid: true };
  },

  /**
   * Validate category data
   * @param {Object} data - Category data
   * @returns {Object} Validation result
   */
  validateCategory(data) {
    if (!data.name || data.name.trim().length < 2) {
      return { valid: false, message: 'Название должно содержать минимум 2 символа' };
    }

    return { valid: true };
  },

  /**
   * Validate budget data
   * @param {Object} data - Budget data
   * @returns {Object} Validation result
   */
  validateBudget(data) {
    if (!data.category) {
      return { valid: false, message: 'Выберите категорию' };
    }

    if (!data.amount || isNaN(parseFloat(data.amount)) || parseFloat(data.amount) <= 0) {
      return { valid: false, message: 'Введите корректную сумму лимита' };
    }

    return { valid: true };
  }
};

// Initialize on load
DataService.init();
