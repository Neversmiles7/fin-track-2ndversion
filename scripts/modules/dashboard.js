/**
 * Dashboard Module
 * Main dashboard functionality - renders data, handles CRUD operations
 */

const Dashboard = {
  // State
  currentMonth: null,
  editingTransaction: null,
  editingCategory: null,
  editingBudget: null,

  // DOM Elements
  elements: {},

  /**
   * Initialize dashboard
   */
  init() {
    // Check authentication
    if (!AuthService.isAuthenticated()) {
      window.location.href = 'login.html';
      return;
    }

    // Set current month
    this.currentMonth = Formatter.getCurrentMonth();

    // Cache DOM elements
    this.cacheElements();

    // Bind events
    this.bindEvents();

    // Initialize UI
    this.initUserMenu();
    this.initMonthFilter();
    this.loadData();
  },

  /**
   * Cache DOM elements
   */
  cacheElements() {
    this.elements = {
      // Summary
      balanceValue: document.getElementById('balanceValue'),
      incomeValue: document.getElementById('incomeValue'),
      expenseValue: document.getElementById('expenseValue'),
      categoriesValue: document.getElementById('categoriesValue'),
      
      // Lists
      transactionsList: document.getElementById('transactionsList'),
      categoryList: document.getElementById('categoryList'),
      budgetsList: document.getElementById('budgetsList'),
      pieChartContainer: document.getElementById('pieChartContainer'),
      
      // Filters
      monthFilter: document.getElementById('monthFilter'),
      
      // Modals
      transactionModal: document.getElementById('transactionModal'),
      categoryModal: document.getElementById('categoryModal'),
      budgetModal: document.getElementById('budgetModal'),
      
      // Forms
      transactionForm: document.getElementById('transactionForm'),
      categoryForm: document.getElementById('categoryForm'),
      budgetForm: document.getElementById('budgetForm')
    };
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => AuthService.logout());

    // Navigation menu
    document.querySelectorAll('.dashboard-menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        // For now, just update active state - full view switching can be added later
        document.querySelectorAll('.dashboard-menu-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
      });
    });

    // Month filter
    this.elements.monthFilter.addEventListener('change', (e) => {
      this.currentMonth = e.target.value;
      this.loadData();
    });

    // Transaction modal buttons
    document.getElementById('addTransactionBtn').addEventListener('click', () => this.openTransactionModal());
    document.getElementById('closeTransactionModal').addEventListener('click', () => this.closeTransactionModal());
    document.getElementById('cancelTransactionBtn').addEventListener('click', () => this.closeTransactionModal());
    
    // Category modal buttons
    document.getElementById('addCategoryBtn').addEventListener('click', () => this.openCategoryModal());
    document.getElementById('closeCategoryModal').addEventListener('click', () => this.closeCategoryModal());
    document.getElementById('cancelCategoryBtn').addEventListener('click', () => this.closeCategoryModal());
    
    // Budget modal buttons
    document.getElementById('addBudgetBtn').addEventListener('click', () => this.openBudgetModal());
    document.getElementById('closeBudgetModal').addEventListener('click', () => this.closeBudgetModal());
    document.getElementById('cancelBudgetBtn').addEventListener('click', () => this.closeBudgetModal());
    document.getElementById('deleteBudgetBtn').addEventListener('click', () => this.deleteBudget());

    // Form submissions
    this.elements.transactionForm.addEventListener('submit', (e) => this.handleTransactionSubmit(e));
    this.elements.categoryForm.addEventListener('submit', (e) => this.handleCategorySubmit(e));
    this.elements.budgetForm.addEventListener('submit', (e) => this.handleBudgetSubmit(e));

    // Close modals on overlay click
    [this.elements.transactionModal, this.elements.categoryModal, this.elements.budgetModal].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    });

    // Type radio buttons styling
    document.addEventListener('change', (e) => {
      if (e.target.name === 'type') {
        const container = e.target.closest('.flex');
        container.querySelectorAll('label').forEach(label => {
          label.classList.remove('btn-primary');
          label.classList.add('btn-secondary');
        });
        e.target.closest('label').classList.remove('btn-secondary');
        e.target.closest('label').classList.add('btn-primary');
        
        // Update category dropdown based on type
        this.updateCategoryDropdown();
      }
    });
  },

  /**
   * Initialize user menu
   */
  initUserMenu() {
    const user = AuthService.getUser();
    if (!user) return;

    document.getElementById('userName').textContent = user.name;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userAvatar').textContent = Formatter.getInitials(user.name);
  },

  /**
   * Initialize month filter dropdown
   */
  initMonthFilter() {
    const months = Formatter.getLastMonths(12);
    this.elements.monthFilter.innerHTML = months.map(month => 
      `<option value="${month}" ${month === this.currentMonth ? 'selected' : ''}>${Formatter.getMonthName(month)}</option>`
    ).join('');
  },

  /**
   * Load all dashboard data
   */
  loadData() {
    this.loadSummary();
    this.loadTransactions();
    this.loadCategories();
    this.loadBudgets();
    this.loadPieChart();
  },

  /**
   * Load and render summary cards
   */
  loadSummary() {
    const summary = DataService.getSummary({ month: this.currentMonth });
    
    this.elements.balanceValue.textContent = Formatter.formatCurrency(summary.balance);
    this.elements.incomeValue.textContent = Formatter.formatCurrency(summary.income);
    this.elements.expenseValue.textContent = Formatter.formatCurrency(summary.expense);
    this.elements.categoriesValue.textContent = summary.categoryCount;

    // Load previous month for trend comparison
    const prevMonthData = this.getPreviousMonthData();
    if (prevMonthData) {
      this.renderTrend('balanceTrend', summary.balance, prevMonthData.balance);
      this.renderTrend('incomeTrend', summary.income, prevMonthData.income, true);
      this.renderTrend('expenseTrend', summary.expense, prevMonthData.expense, false);
    }
  },

  /**
   * Get previous month data for trend calculation
   */
  getPreviousMonthData() {
    const [year, month] = this.currentMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    
    return DataService.getSummary({ month: prevMonth });
  },

  /**
   * Render trend indicator
   */
  renderTrend(elementId, current, previous, higherIsBetter = true) {
    const el = document.getElementById(elementId);
    if (!el || previous === 0) {
      el.textContent = '';
      return;
    }

    const change = ((current - previous) / Math.abs(previous)) * 100;
    const isUp = change >= 0;
    const shouldShowGreen = higherIsBetter ? isUp : !isUp;

    el.className = `summary-card-trend ${shouldShowGreen ? 'up' : 'down'}`;
    el.textContent = `${isUp ? '↑' : '↓'} ${Math.abs(change).toFixed(1)}%`;
  },

  /**
   * Load and render transactions list
   */
  loadTransactions() {
    const transactions = DataService.getTransactions({ month: this.currentMonth }).slice(0, 10);
    const categories = DataService.getCategories();

    if (transactions.length === 0) {
      this.elements.transactionsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📝</div>
          <div class="empty-state-title">Нет операций</div>
          <div class="empty-state-text">Добавьте первую операцию, чтобы начать учёт</div>
          <button class="btn btn-primary btn-sm" onclick="Dashboard.openTransactionModal()">Добавить</button>
        </div>
      `;
      return;
    }

    this.elements.transactionsList.innerHTML = transactions.map(t => {
      const category = categories.find(c => c.id === t.category);
      const icon = t.type === 'income' ? '📈' : '📉';
      const bgClass = t.type === 'income' ? 'income' : 'expense';
      
      return `
        <div class="transaction-item">
          <div class="transaction-icon ${bgClass}">${category?.icon || icon}</div>
          <div class="transaction-details">
            <div class="transaction-title">${t.title || category?.name || 'Без названия'}</div>
            <div class="transaction-meta">
              <span>${Formatter.formatDateShort(t.date)}</span>
              ${category ? `<span class="transaction-category">${category.name}</span>` : ''}
            </div>
          </div>
          <div class="transaction-amount ${bgClass}">
            ${t.type === 'income' ? '+' : '-'}${Formatter.formatCurrency(t.amount)}
          </div>
          <div class="transaction-actions">
            <button class="transaction-action-btn" onclick="Dashboard.editTransaction('${t.id}')" title="Редактировать">
              ✏️
            </button>
            <button class="transaction-action-btn delete" onclick="Dashboard.deleteTransaction('${t.id}')" title="Удалить">
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Load and render categories list
   */
  loadCategories() {
    const categories = DataService.getCategories();
    const expensesByCategory = DataService.getSpendingByCategory({ month: this.currentMonth });

    if (categories.length === 0) {
      this.elements.categoryList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-title">Нет категорий</div>
        </div>
      `;
      return;
    }

    this.elements.categoryList.innerHTML = categories.map(c => {
      const spending = expensesByCategory.find(s => s.categoryId === c.id);
      const spent = spending?.amount || 0;
      
      return `
        <div class="category-item">
          <div class="category-item-left">
            <div class="category-item-icon">${c.icon || '📁'}</div>
            <span class="category-item-name">${c.name}</span>
          </div>
          <div class="category-item-actions">
            ${c.isCustom ? `
              <button class="category-action-btn" onclick="Dashboard.editCategory('${c.id}')" title="Редактировать">✏️</button>
              <button class="category-action-btn delete" onclick="Dashboard.deleteCategory('${c.id}')" title="Удалить">🗑️</button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Load and render budgets
   */
  loadBudgets() {
    const budgets = DataService.getBudgets();
    const categories = DataService.getCategories();
    const expensesByCategory = DataService.getSpendingByCategory({ month: this.currentMonth });

    if (budgets.length === 0) {
      this.elements.budgetsList.innerHTML = `
        <div class="empty-state" style="padding: var(--spacing-6);">
          <div class="empty-state-title" style="font-size: var(--font-size-sm);">Нет бюджетов</div>
          <div class="empty-state-text" style="margin-bottom: var(--spacing-3); font-size: var(--font-size-xs);">
            Установите лимиты расходов
          </div>
          <button class="btn btn-primary btn-sm" onclick="Dashboard.openBudgetModal()">Создать</button>
        </div>
      `;
      return;
    }

    this.elements.budgetsList.innerHTML = budgets.map(b => {
      const category = categories.find(c => c.id === b.category);
      const spent = expensesByCategory.find(s => s.categoryId === b.category)?.amount || 0;
      const percentage = Formatter.calculatePercentage(spent, b.amount);
      const statusClass = percentage >= 100 ? 'danger' : percentage >= 80 ? 'warning' : '';

      return `
        <div class="budget-item">
          <div class="budget-header">
            <span class="budget-category">${category?.icon || '📁'} ${category?.name || 'Неизвестно'}</span>
            <span class="budget-amounts">${Formatter.formatCurrency(spent)} / ${Formatter.formatCurrency(b.amount)}</span>
          </div>
          <div class="budget-progress-bar">
            <div class="budget-progress-fill ${statusClass}" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Load and render pie chart
   */
  loadPieChart() {
    const spending = DataService.getSpendingByCategory({ month: this.currentMonth });
    
    if (spending.length === 0) {
      this.elements.pieChartContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📊</div>
          <div class="empty-state-title">Нет данных</div>
          <div class="empty-state-text">Добавьте операции с расходами</div>
        </div>
      `;
      return;
    }

    // Create simple CSS-based pie chart visualization
    const total = spending.reduce((sum, s) => sum + s.amount, 0);
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#6b7280'];
    
    let cumulativePercent = 0;
    const segments = spending.slice(0, 8).map((s, i) => {
      const percent = (s.amount / total) * 100;
      const startAngle = cumulativePercent * 3.6;
      cumulativePercent += percent;
      
      return {
        ...s,
        color: colors[i % colors.length],
        percent,
        startAngle
      };
    });

    // Create conic gradient
    const gradientParts = segments.map((s, i) => {
      const endAngle = segments.slice(0, i + 1).reduce((sum, seg) => sum + seg.percent, 0);
      const startAngle = i === 0 ? 0 : segments.slice(0, i).reduce((sum, seg) => sum + seg.percent, 0);
      return `${s.color} ${startAngle}% ${endAngle}%`;
    });

    this.elements.pieChartContainer.innerHTML = `
      <div style="display: flex; align-items: center; gap: var(--spacing-8); width: 100%;">
        <div style="position: relative; width: 200px; height: 200px; flex-shrink: 0;">
          <div style="
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: conic-gradient(${gradientParts.join(', ')});
          "></div>
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 120px;
            height: 120px;
            background: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
          ">
            <span style="font-size: var(--font-size-xs); color: var(--color-gray-500);">Всего</span>
            <span style="font-weight: 600; color: var(--color-gray-900);">${Formatter.formatCurrency(total)}</span>
          </div>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; gap: var(--spacing-2);">
          ${segments.map(s => `
            <div style="display: flex; align-items: center; gap: var(--spacing-2);">
              <div style="width: 12px; height: 12px; border-radius: 2px; background: ${s.color};"></div>
              <span style="font-size: var(--font-size-sm); color: var(--color-gray-700); flex: 1;">${s.categoryName}</span>
              <span style="font-size: var(--font-size-sm); font-weight: 500; color: var(--color-gray-900);">${Formatter.formatCurrency(s.amount)}</span>
              <span style="font-size: var(--font-size-xs); color: var(--color-gray-500); width: 40px; text-align: right;">${s.percent.toFixed(1)}%</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  /* ==================== TRANSACTION MODAL ==================== */

  openTransactionModal(transactionId = null) {
    this.editingTransaction = transactionId;
    const form = this.elements.transactionForm;
    const modalTitle = document.getElementById('transactionModalTitle');
    
    // Reset form
    form.reset();
    document.getElementById('transactionId').value = '';
    document.getElementById('transactionDate').value = Formatter.formatDateInput(new Date());
    
    // Clear errors
    form.querySelectorAll('.form-error').forEach(el => el.textContent = '');

    // Populate category dropdown
    this.updateCategoryDropdown();

    if (transactionId) {
      // Edit mode
      const transaction = DataService.getTransaction(transactionId);
      if (!transaction) return;

      modalTitle.textContent = 'Редактирование операции';
      document.getElementById('transactionId').value = transaction.id;
      document.getElementById('transactionAmount').value = transaction.amount;
      document.getElementById('transactionCategory').value = transaction.category;
      document.getElementById('transactionTitle').value = transaction.title || '';
      document.getElementById('transactionDate').value = transaction.date;
      document.getElementById('transactionDescription').value = transaction.description || '';
      
      // Set radio button
      const radio = form.querySelector(`input[name="type"][value="${transaction.type}"]`);
      if (radio) {
        radio.checked = true;
        radio.closest('label').classList.remove('btn-secondary');
        radio.closest('label').classList.add('btn-primary');
      }
    } else {
      modalTitle.textContent = 'Новая операция';
    }

    this.elements.transactionModal.classList.add('active');
  },

  closeTransactionModal() {
    this.elements.transactionModal.classList.remove('active');
    this.editingTransaction = null;
  },

  updateCategoryDropdown() {
    const typeEl = this.elements.transactionForm.querySelector('input[name="type"]:checked');
    const type = typeEl?.value || 'expense';
    const categories = DataService.getCategories().filter(c => c.type === type);
    
    const select = document.getElementById('transactionCategory');
    select.innerHTML = `
      <option value="">Выберите категорию</option>
      ${categories.map(c => `<option value="${c.id}">${c.icon || '📁'} ${c.name}</option>`).join('')}
    `;
  },

  handleTransactionSubmit(e) {
    e.preventDefault();
    
    const formData = {
      type: this.elements.transactionForm.querySelector('input[name="type"]:checked').value,
      amount: document.getElementById('transactionAmount').value,
      category: document.getElementById('transactionCategory').value,
      title: document.getElementById('transactionTitle').value,
      date: document.getElementById('transactionDate').value,
      description: document.getElementById('transactionDescription').value
    };

    // Validate
    const validation = DataService.validateTransaction(formData);
    if (!validation.valid) {
      Toast.error('Ошибка', validation.message);
      return;
    }

    try {
      if (this.editingTransaction) {
        DataService.updateTransaction(this.editingTransaction, formData);
        Toast.success('Готово', 'Операция обновлена');
      } else {
        DataService.createTransaction(formData);
        Toast.success('Готово', 'Операция добавлена');
      }
      
      this.closeTransactionModal();
      this.loadData();
    } catch (error) {
      Toast.error('Ошибка', error.message);
    }
  },

  editTransaction(id) {
    this.openTransactionModal(id);
  },

  deleteTransaction(id) {
    if (!confirm('Вы уверены, что хотите удалить эту операцию?')) return;
    
    DataService.deleteTransaction(id);
    Toast.success('Готово', 'Операция удалена');
    this.loadData();
  },

  /* ==================== CATEGORY MODAL ==================== */

  openCategoryModal(categoryId = null) {
    this.editingCategory = categoryId;
    const form = this.elements.categoryForm;
    const modalTitle = document.getElementById('categoryModalTitle');
    
    form.reset();
    document.getElementById('categoryId').value = '';
    form.querySelectorAll('.form-error').forEach(el => el.textContent = '');

    if (categoryId) {
      const category = DataService.getCategory(categoryId);
      if (!category || !category.isCustom) {
        Toast.error('Ошибка', 'Нельзя редактировать системные категории');
        return;
      }

      modalTitle.textContent = 'Редактирование категории';
      document.getElementById('categoryId').value = category.id;
      document.getElementById('categoryName').value = category.name;
      document.getElementById('categoryIcon').value = category.icon || '';
      document.getElementById('categoryType').value = category.type;
    } else {
      modalTitle.textContent = 'Новая категория';
    }

    this.elements.categoryModal.classList.add('active');
  },

  closeCategoryModal() {
    this.elements.categoryModal.classList.remove('active');
    this.editingCategory = null;
  },

  handleCategorySubmit(e) {
    e.preventDefault();
    
    const formData = {
      name: document.getElementById('categoryName').value,
      icon: document.getElementById('categoryIcon').value || '📁',
      type: document.getElementById('categoryType').value
    };

    const validation = DataService.validateCategory(formData);
    if (!validation.valid) {
      Toast.error('Ошибка', validation.message);
      return;
    }

    try {
      if (this.editingCategory) {
        DataService.updateCategory(this.editingCategory, formData);
        Toast.success('Готово', 'Категория обновлена');
      } else {
        DataService.createCategory(formData);
        Toast.success('Готово', 'Категория создана');
      }
      
      this.closeCategoryModal();
      this.loadData();
    } catch (error) {
      Toast.error('Ошибка', error.message);
    }
  },

  editCategory(id) {
    this.openCategoryModal(id);
  },

  deleteCategory(id) {
    const category = DataService.getCategory(id);
    if (!confirm(`Вы уверены, что хотите удалить категорию "${category?.name}"?`)) return;
    
    try {
      DataService.deleteCategory(id);
      Toast.success('Готово', 'Категория удалена');
      this.loadData();
    } catch (error) {
      Toast.error('Ошибка', error.message);
    }
  },

  /* ==================== BUDGET MODAL ==================== */

  openBudgetModal(categoryId = null) {
    const form = this.elements.budgetForm;
    const categories = DataService.getCategories().filter(c => c.type === 'expense');
    
    form.reset();
    form.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    document.getElementById('budgetId').value = '';
    document.getElementById('deleteBudgetBtn').style.display = 'none';

    // Populate category dropdown
    const select = document.getElementById('budgetCategory');
    select.innerHTML = `
      <option value="">Выберите категорию</option>
      ${categories.map(c => `<option value="${c.id}">${c.icon || '📁'} ${c.name}</option>`).join('')}
    `;

    // If editing existing budget
    if (categoryId) {
      const budget = DataService.getBudgetByCategory(categoryId);
      if (budget) {
        document.getElementById('budgetId').value = budget.id;
        document.getElementById('budgetCategory').value = budget.category;
        document.getElementById('budgetAmount').value = budget.amount;
        document.getElementById('deleteBudgetBtn').style.display = 'block';
      }
    }

    this.elements.budgetModal.classList.add('active');
  },

  closeBudgetModal() {
    this.elements.budgetModal.classList.remove('active');
    this.editingBudget = null;
  },

  handleBudgetSubmit(e) {
    e.preventDefault();
    
    const formData = {
      category: document.getElementById('budgetCategory').value,
      amount: document.getElementById('budgetAmount').value,
      month: this.currentMonth
    };

    const validation = DataService.validateBudget(formData);
    if (!validation.valid) {
      Toast.error('Ошибка', validation.message);
      return;
    }

    try {
      DataService.saveBudget(formData);
      Toast.success('Готово', 'Бюджет сохранён');
      this.closeBudgetModal();
      this.loadData();
    } catch (error) {
      Toast.error('Ошибка', error.message);
    }
  },

  deleteBudget() {
    const budgetId = document.getElementById('budgetId').value;
    if (!budgetId) return;
    
    if (!confirm('Вы уверены, что хотите удалить этот бюджет?')) return;
    
    DataService.deleteBudget(budgetId);
    Toast.success('Готово', 'Бюджет удалён');
    this.closeBudgetModal();
    this.loadData();
  }
};

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Dashboard.init());
} else {
  Dashboard.init();
}
