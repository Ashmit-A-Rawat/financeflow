import React, { useState, useEffect } from 'react';
import { authAPI, userAPI, transactionAPI } from '../services/api.jsx';
import { Plus, TrendingUp, TrendingDown, Wallet, Target, Users, CreditCard, LogOut, LogIn, UserPlus, DollarSign, BarChart3 } from 'lucide-react';

const Dashboard = () => {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Auth form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    email: '', password: '', firstName: '', lastName: '', monthlyIncome: '', savingsGoal: ''
  });
  
  // Transaction form states
  const [newTransaction, setNewTransaction] = useState({
    description: '', amount: '', category: 'FOOD', type: 'DEBIT'
  });

  // Check if user is logged in on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    
    console.log('🔐 Debug - Token exists:', !!token);
    console.log('👤 Debug - UserData:', userData);
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        console.log('✅ Parsed user:', user);
        console.log('🆔 User ID type:', typeof user.id, 'Value:', user.id);
        
        setCurrentUser(user);
        setCurrentView('dashboard');
        
        // Make sure we have the user ID before loading users
        if (user.id) {
          console.log('🚀 Loading users with ID:', user.id);
          loadUsers(user.id);
        } else {
          console.error('❌ No user ID found in user data');
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Load user data when selected user changes
  useEffect(() => {
    if (selectedUser) {
      loadUserData(selectedUser.id);
    }
  }, [selectedUser]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      console.log('🚀 Login attempt with:', loginForm.email);
      
      const response = await authAPI.login(loginForm.email, loginForm.password);
      console.log('✅ Login response:', response.data);
      
      const { token, userId, firstName, lastName, email } = response.data;
      
      localStorage.setItem('token', token);
      const userData = { id: userId, firstName, lastName, email };
      localStorage.setItem('userData', JSON.stringify(userData));
      
      console.log('💾 Saved to localStorage - User ID:', userId);
      
      setCurrentUser(userData);
      setCurrentView('dashboard');
      setLoginForm({ email: '', password: '' });
      loadUsers(userId);
    } catch (error) {
      console.error('❌ Login error:', error);
      alert('Login failed: ' + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await authAPI.register({
        ...registerForm,
        monthlyIncome: parseFloat(registerForm.monthlyIncome),
        savingsGoal: parseFloat(registerForm.savingsGoal)
      });
      
      const { token, userId } = response.data;
      localStorage.setItem('token', token);
      
      const loginResponse = await authAPI.login(registerForm.email, registerForm.password);
      const { firstName, lastName, email } = loginResponse.data;
      
      const userData = { id: userId, firstName, lastName, email };
      localStorage.setItem('userData', JSON.stringify(userData));
      
      setCurrentUser(userData);
      setCurrentView('dashboard');
      setRegisterForm({ email: '', password: '', firstName: '', lastName: '', monthlyIncome: '', savingsGoal: '' });
      loadUsers(userId);
    } catch (error) {
      alert('Registration failed: ' + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setCurrentUser(null);
    setCurrentView('login');
    setUsers([]);
    setTransactions([]);
    setSelectedUser(null);
  };

  const loadUsers = async (userId) => {
    try {
      console.log('🔍 Loading users for userId:', userId);
      
      // Use getAllUsers as fallback since /me endpoint might have issues
      const response = await userAPI.getAllUsers();
      console.log('✅ All users data:', response.data);
      
      // Filter to show only the current user's account
      const filteredUsers = response.data.filter(user => {
        console.log(`Comparing: user.id=${user.id} (type: ${typeof user.id}) with userId=${userId} (type: ${typeof userId})`);
        return user.id == userId; // Use == for loose comparison to handle string/number mismatch
      });
      
      console.log('👤 Filtered users for current user:', filteredUsers);
      
      setUsers(filteredUsers);
      
      if (filteredUsers.length > 0 && !selectedUser) {
        setSelectedUser(filteredUsers[0]);
        console.log('✅ Selected user set:', filteredUsers[0]);
      } else if (filteredUsers.length === 0) {
        console.warn('❌ No users found for current user ID');
        // Create fallback user from currentUser data
        if (currentUser) {
          const fallbackUser = {
            id: currentUser.id,
            firstName: currentUser.firstName,
            lastName: currentUser.lastName,
            email: currentUser.email,
            monthlyIncome: 5000, // Default value
            savingsGoal: 1000    // Default value
          };
          setUsers([fallbackUser]);
          setSelectedUser(fallbackUser);
          console.log('🔄 Created fallback user:', fallbackUser);
        }
      }
    } catch (error) {
      console.error('❌ Error loading users:', error);
    }
  };

  const loadUserData = async (userId) => {
    try {
      const [transactionsRes, balanceRes] = await Promise.all([
        transactionAPI.getUserTransactions(userId),
        transactionAPI.getUserBalance(userId)
      ]);
      setTransactions(transactionsRes.data);
      setBalance(balanceRes.data);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    try {
      await transactionAPI.createTransaction({
        ...newTransaction,
        amount: parseFloat(newTransaction.amount),
        userId: selectedUser.id
      });
      setNewTransaction({ description: '', amount: '', category: 'FOOD', type: 'DEBIT' });
      loadUserData(selectedUser.id);
    } catch (error) {
      alert('Error creating transaction: ' + (error.response?.data || error.message));
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getTransactionColor = (type) => {
    return type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600';
  };

  const getTransactionIcon = (type) => {
    return type === 'CREDIT' ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
  };

  const getBalanceColor = () => {
    if (balance > 0) return 'text-emerald-600';
    if (balance < 0) return 'text-rose-600';
    return 'text-slate-600';
  };

  // Category options
  const incomeCategories = [
    { value: 'SALARY', label: 'Salary' },
    { value: 'FREELANCE', label: 'Freelance' },
    { value: 'INVESTMENT', label: 'Investment' },
    { value: 'BUSINESS', label: 'Business' },
    { value: 'OTHER_INCOME', label: 'Other Income' }
  ];

  const expenseCategories = [
    { value: 'FOOD', label: 'Food & Dining' },
    { value: 'TRANSPORT', label: 'Transport' },
    { value: 'ENTERTAINMENT', label: 'Entertainment' },
    { value: 'BILLS', label: 'Bills & Utilities' },
    { value: 'SHOPPING', label: 'Shopping' },
    { value: 'HEALTH', label: 'Healthcare' },
    { value: 'EDUCATION', label: 'Education' },
    { value: 'TRAVEL', label: 'Travel' },
    { value: 'OTHER_EXPENSE', label: 'Other Expense' }
  ];

  const currentCategories = newTransaction.type === 'CREDIT' ? incomeCategories : expenseCategories;

  // Login/Register Views
  if (currentView === 'login' || currentView === 'register') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="p-3 bg-slate-900 rounded-lg">
                  <Wallet className="text-white" size={28} />
                </div>
                <h1 className="text-2xl font-bold text-slate-900">FinanceFlow</h1>
              </div>
              <p className="text-slate-600 text-sm">Manage your finances with clarity</p>
            </div>

            {currentView === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 text-white py-2.5 px-4 rounded-lg hover:bg-slate-800 transition duration-200 font-medium flex items-center justify-center gap-2"
                >
                  <LogIn size={18} />
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('register')}
                  className="w-full border border-slate-300 text-slate-700 py-2.5 px-4 rounded-lg hover:bg-slate-50 transition duration-200 text-sm"
                >
                  Need an account? Sign up
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">First Name</label>
                    <input
                      type="text"
                      placeholder="First name"
                      value={registerForm.firstName}
                      onChange={(e) => setRegisterForm({...registerForm, firstName: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      placeholder="Last name"
                      value={registerForm.lastName}
                      onChange={(e) => setRegisterForm({...registerForm, lastName: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="Create a password"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Income</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={registerForm.monthlyIncome}
                      onChange={(e) => setRegisterForm({...registerForm, monthlyIncome: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      step="0.01"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Savings Goal</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={registerForm.savingsGoal}
                      onChange={(e) => setRegisterForm({...registerForm, savingsGoal: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      step="0.01"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 text-white py-2.5 px-4 rounded-lg hover:bg-slate-800 transition duration-200 font-medium flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} />
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('login')}
                  className="w-full border border-slate-300 text-slate-700 py-2.5 px-4 rounded-lg hover:bg-slate-50 transition duration-200 text-sm"
                >
                  Already have an account? Sign in
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main Dashboard View
  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pt-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 rounded-lg">
              <Wallet className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">FinanceFlow</h1>
              <p className="text-slate-600 text-sm">Welcome back, {currentUser?.firstName}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white text-slate-700 py-2 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 transition duration-200 text-sm font-medium"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Left Sidebar - User Selection */}
          <div className="xl:col-span-1 space-y-6">
            {/* Users List Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-900">
                <Users size={18} /> Accounts ({users.length})
              </h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {users.map(user => (
                  <div
                    key={user.id}
                    className={`p-3 border rounded-lg cursor-pointer transition duration-200 ${
                      selectedUser?.id === user.id 
                        ? 'border-slate-900 bg-slate-50' 
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    onClick={() => setSelectedUser(user)}
                  >
                    <div className="font-medium text-slate-900 text-sm">{user.firstName} {user.lastName}</div>
                    <div className="text-xs text-slate-600 mt-1">{user.email}</div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-emerald-600 font-medium">
                        {formatCurrency(user.monthlyIncome)}
                      </span>
                      <Target size={12} className="text-slate-400" />
                    </div>
                  </div>
                ))}
                
                {users.length === 0 && (
                  <div className="text-center py-4 text-slate-500">
                    <p className="text-sm">No accounts found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="xl:col-span-3 space-y-6">
            {/* Balance Overview */}
            {selectedUser && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <BarChart3 size={20} className="text-slate-600" />
                      <h2 className="text-lg font-semibold text-slate-900">Balance Overview</h2>
                    </div>
                    <p className={`text-3xl font-bold mb-3 ${getBalanceColor()}`}>
                      {formatCurrency(balance)}
                    </p>
                    <p className="text-slate-600 text-sm">
                      Viewing: <span className="font-medium">{selectedUser.firstName} {selectedUser.lastName}</span>
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <span className="text-slate-600">Monthly Goal: <span className="font-medium text-emerald-600">{formatCurrency(selectedUser.savingsGoal)}</span></span>
                      <span className="text-slate-600">Income: <span className="font-medium text-slate-900">{formatCurrency(selectedUser.monthlyIncome)}</span></span>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <DollarSign size={48} className="text-slate-300" />
                  </div>
                </div>
              </div>
            )}

            {/* Transaction Creation */}
            {selectedUser && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-900">
                  <CreditCard size={18} /> New Transaction
                </h2>
                <form onSubmit={handleCreateTransaction} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                    <input
                      type="text"
                      placeholder="What's this for?"
                      value={newTransaction.description}
                      onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Amount</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={newTransaction.amount}
                        onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                        step="0.01"
                        min="0.01"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
                      <select
                        value={newTransaction.type}
                        onChange={(e) => setNewTransaction({...newTransaction, type: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      >
                        <option value="DEBIT">Expense</option>
                        <option value="CREDIT">Income</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                      <select
                        value={newTransaction.category}
                        onChange={(e) => setNewTransaction({...newTransaction, category: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition duration-200"
                      >
                        {currentCategories.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-slate-900 text-white py-2.5 px-4 rounded-lg hover:bg-slate-800 transition duration-200 font-medium flex items-center justify-center gap-2"
                  >
                    <Plus size={18} />
                    Add Transaction
                  </button>
                </form>
              </div>
            )}

            {/* Transactions History */}
            {selectedUser && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                    <CreditCard size={18} /> Recent Transactions
                  </h2>
                  <span className="text-sm text-slate-500">
                    {transactions.length} total
                  </span>
                </div>
                
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transactions.slice().reverse().map(transaction => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:border-slate-300 transition duration-200">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${
                          transaction.type === 'CREDIT' 
                            ? 'bg-emerald-50 text-emerald-600' 
                            : 'bg-rose-50 text-rose-600'
                        }`}>
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-slate-900 text-sm">{transaction.description}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded capitalize">
                              {transaction.category.toLowerCase().replace('_', ' ')}
                            </span>
                            <span className="text-xs text-slate-500">
                              {new Date(transaction.transactionDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className={`font-semibold text-sm ${getTransactionColor(transaction.type)}`}>
                        {transaction.type === 'CREDIT' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </div>
                    </div>
                  ))}
                  
                  {transactions.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <CreditCard size={32} className="mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No transactions yet</p>
                      <p className="text-xs mt-1">Add your first transaction above</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;