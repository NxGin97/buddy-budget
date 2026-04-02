import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Expense,
  SharedAccount,
  User,
  CategoryBudget,
  CustomCategory,
  Notification,
  MonthlyIncome,
  SharedIncome,
  IncomeEntry,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  DEFAULT_CATEGORIES
} from '../models/budgets';
import { db } from '../config/firebase';
import {
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from './AuthContext';

interface BudgetContextType {
  currentUser: User | null;
  users: User[];
  expenses: Expense[];
  sharedAccounts: SharedAccount[];
  categoryBudgets: CategoryBudget[];
  customCategories: CustomCategory[];
  notifications: Notification[];
  monthlyIncome: MonthlyIncome | null;
  sharedIncome: SharedIncome | null;
  incomeEntries: IncomeEntry[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addSharedAccount: (account: Omit<SharedAccount, 'id'>) => Promise<void>;
  deleteSharedAccount: (id: string) => Promise<void>;
  setCategoryBudget: (budget: Omit<CategoryBudget, 'id'>) => Promise<void>;
  deleteCategoryBudget: (id: string) => Promise<void>;
  addCustomCategory: (category: Omit<CustomCategory, 'id'>) => Promise<void>;
  deleteCustomCategory: (id: string) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  setMonthlyIncome: (income: number, month: string) => Promise<void>;
  setSharedIncome: (userId: string, contribution: number, month: string) => Promise<void>;
  addIncomeEntry: (entry: Omit<IncomeEntry, 'id' | 'createdAt'>) => Promise<void>;
  deleteIncomeEntry: (id: string) => Promise<void>;
  getTotalIncome: (month: string) => number;
  getAllCategories: () => string[];
  getCategoryColor: (category: string) => string;
  getCategoryIcon: (category: string) => string;
  getBudgetUsage: (category: string) => { spent: number; limit: number; percentage: number; isWarning: boolean };
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const { currentUser: authUser, username } = useAuth();
  const currentBudgetUser: User | null =
  authUser && username
    ? {
        id: authUser.uid,
        name: authUser.displayName || "You",
        username: username
      }
    : null;
  const [users, setUsers] = useState<User[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [sharedAccounts, setSharedAccounts] = useState<SharedAccount[]>([]);
  const [categoryBudgets, setCategoryBudgetsState] = useState<CategoryBudget[]>([]);
  const [customCategories, setCustomCategoriesState] = useState<CustomCategory[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [monthlyIncome, setMonthlyIncomeState] = useState<MonthlyIncome | null>(null);
  const [sharedIncome, setSharedIncomeState] = useState<SharedIncome | null>(null);
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>([]);
  const [budgetGroupId, setBudgetGroupId] = useState<string | null>(null);

  useEffect(() => {
  if (currentBudgetUser) {
    setUsers([currentBudgetUser]);
  }
}, [currentBudgetUser]);

  const userId = authUser?.uid;

  useEffect(() => {
    if (!authUser) return;

    const loadBudgetGroup = async () => {
      try {
        const userDocRef = doc(db, 'users', authUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.budgetGroupId) {
            setBudgetGroupId(userData.budgetGroupId);
          }

          // Load shared users
          if (userData.sharedWith && userData.sharedWith.length > 0) {
            const sharedUsers: User[] = currentBudgetUser ? [currentBudgetUser]: [];
            for (const sharedUserId of userData.sharedWith) {
              const sharedUserDoc = await getDoc(doc(db, 'users', sharedUserId));
              if (sharedUserDoc.exists()) {
                sharedUsers.push({
                  id: sharedUserId,
                  name: sharedUserDoc.data().name || 'User',
                  username: sharedUserDoc.data(). username
                });
              }
            }
            setUsers(sharedUsers);
          }
        }
      } catch (error) {
        console.error('Error loading budget group:', error);
      }
    };

    loadBudgetGroup();
  }, [authUser]);

  // FIRESTORE LISTENERS - Real-time sync

  // Listen to expenses
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const expenseData: Expense[] = [];
        snapshot.forEach((doc) => {
          expenseData.push({ id: doc.id, ...doc.data() } as Expense);
        });
        setExpenses(expenseData);
      },
      (error) => {
        console.error('Error loading expenses:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to shared accounts
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'sharedAccounts'),
      where('members', 'array-contains', userId)
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const accountData: SharedAccount[] = [];
        snapshot.forEach((doc) => {
          accountData.push({ id: doc.id, ...doc.data() } as SharedAccount);
        });
        setSharedAccounts(accountData);
      },
      (error) => {
        console.error('Error loading shared accounts:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to category budgets
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'categoryBudgets'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const budgetData: CategoryBudget[] = [];
        snapshot.forEach((doc) => {
          budgetData.push({ id: doc.id, ...doc.data() } as CategoryBudget);
        });
        setCategoryBudgetsState(budgetData);
      },
      (error) => {
        console.error('Error loading category budgets:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to custom categories
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'customCategories'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const categoryData: CustomCategory[] = [];
        snapshot.forEach((doc) => {
          categoryData.push({ id: doc.id, ...doc.data() } as CustomCategory);
        });
        setCustomCategoriesState(categoryData);
      },
      (error) => {
        console.error('Error loading custom categories:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to notifications
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const notificationData: Notification[] = [];
        snapshot.forEach((doc) => {
          notificationData.push({ id: doc.id, ...doc.data() } as Notification);
        });
        setNotifications(notificationData);
      },
      (error) => {
        console.error('Error loading notifications:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to monthly income
  useEffect(() => {
    if (!userId) return;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const docId = `${userId}-${currentMonth}`;
    const docRef = doc(db, 'monthlyIncomes', docId);

    const unsubscribe = onSnapshot(docRef,
      (doc) => {
        if (doc.exists()) {
          setMonthlyIncomeState({ month: currentMonth, amount: doc.data().amount });
        } else {
          setMonthlyIncomeState(null);
        }
      },
      (error) => {
        console.error('Error loading monthly income:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to income entries
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'incomeEntries'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const entryData: IncomeEntry[] = [];
        snapshot.forEach((doc) => {
          entryData.push({ id: doc.id, ...doc.data() } as IncomeEntry);
        });
        setIncomeEntries(entryData);
      },
      (error) => {
        console.error('Error loading income entries:', error);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Listen to shared income
  useEffect(() => {
    if (!budgetGroupId) return;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const docId = `${budgetGroupId}-${currentMonth}`;
    const docRef = doc(db, 'sharedIncomes', docId);

    const unsubscribe = onSnapshot(docRef,
      (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          setSharedIncomeState({
            month: data.month,
            totalAmount: data.totalAmount,
            contributions: data.contributions
          });
        } else {
          setSharedIncomeState(null);
        }
      },
      (error) => {
        console.error('Error loading shared income:', error);
      }
    );

    return () => unsubscribe();
  }, [budgetGroupId]);

  // Check budgets and create notifications when expenses are added
  useEffect(() => {
    if (!userId) return;

    const checkBudgets = async () => {
      const currentMonth = new Date().toISOString().slice(0, 7);
      const monthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));

      for (const budget of categoryBudgets) {
        const categorySpent = monthExpenses
          .filter(e => e.category === budget.category)
          .reduce((sum, e) => sum + e.amount, 0);

        let limit = budget.limit;
        if (budget.type === 'percentage' && monthlyIncome) {
          const totalIncome = getTotalIncome(currentMonth);
          limit = (totalIncome * (budget.percentage || 0)) / 100;
        }

        const percentage = (categorySpent / limit) * 100;

        // Create warning if approaching 90%
        if (percentage >= 90 && percentage < 100) {
          const existingWarning = notifications.find(
            n => n.type === 'budget_warning' && n.categoryBudgetId === budget.id && !n.read
          );

          if (!existingWarning) {
            try {
              await addDoc(collection(db, 'notifications'), {
                type: 'budget_warning',
                message: `${budget.category} budget at ${percentage.toFixed(0)}% ($${categorySpent.toFixed(2)} of $${limit.toFixed(2)})`,
                read: false,
                createdAt: new Date().toISOString(),
                userId: userId,
                categoryBudgetId: budget.id,
              });
            } catch (error) {
              console.error('Error creating notification:', error);
            }
          }
        }
      }
    };

    checkBudgets();
  }, [expenses, categoryBudgets, monthlyIncome, userId]);

  // CRUD OPERATIONS

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    try {
      const docRef = await addDoc(collection(db, 'expenses'), {
        ...expense,
        createdAt: new Date().toISOString(),
      });

      // Create notification for shared expenses
      if (expense.type === 'shared' && expense.userId !== userId) {
        const account = sharedAccounts.find(a => a.id === expense.sharedAccountId);
        const user = users.find(u => u.id === expense.userId);

        await addDoc(collection(db, 'notifications'), {
          type: 'expense',
          message: `${user?.name || 'Someone'} added $${expense.amount.toFixed(2)} to ${account?.name || 'Shared'} (${expense.category})`,
          read: false,
          createdAt: new Date().toISOString(),
          userId: userId,
          expenseId: docRef.id,
        });
      }
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'expenses', id));
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  };

  const addSharedAccount = async (account: Omit<SharedAccount, 'id'>) => {
    try {
      await addDoc(collection(db, 'sharedAccounts'), {
        ...account,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error adding shared account:', error);
      throw error;
    }
  };

  const deleteSharedAccount = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'sharedAccounts', id));
    } catch (error) {
      console.error('Error deleting shared account:', error);
      throw error;
    }
  };

  const setCategoryBudget = async (budget: Omit<CategoryBudget, 'id'>) => {
    try {
      // Check if budget already exists for this category
      const q = query(
        collection(db, 'categoryBudgets'),
        where('userId', '==', userId),
        where('category', '==', budget.category)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Update existing budget
        const existingDoc = querySnapshot.docs[0];
        await updateDoc(doc(db, 'categoryBudgets', existingDoc.id), {
          limit: budget.limit,
          type: budget.type,
          percentage: budget.percentage,
        });
      } else {
        // Add new budget
        await addDoc(collection(db, 'categoryBudgets'), {
          ...budget,
          userId: userId,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error setting category budget:', error);
      throw error;
    }
  };

  const deleteCategoryBudget = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categoryBudgets', id));
    } catch (error) {
      console.error('Error deleting category budget:', error);
      throw error;
    }
  };

  const addCustomCategory = async (category: Omit<CustomCategory, 'id'>) => {
    try {
      await addDoc(collection(db, 'customCategories'), {
        ...category,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error adding custom category:', error);
      throw error;
    }
  };

  const deleteCustomCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'customCategories', id));
    } catch (error) {
      console.error('Error deleting custom category:', error);
      throw error;
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), {
        read: true,
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  };

  const clearAllNotifications = async () => {
    try {
      const batch = notifications.map(n =>
        updateDoc(doc(db, 'notifications', n.id), { read: true })
      );
      await Promise.all(batch);
    } catch (error) {
      console.error('Error clearing notifications:', error);
      throw error;
    }
  };

  const setMonthlyIncome = async (income: number, month: string) => {
    try {
      const docId = `${userId}-${month}`;
      await setDoc(doc(db, 'monthlyIncomes', docId), {
        month,
        amount: income,
        userId: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error setting monthly income:', error);
      throw error;
    }
  };

  const setSharedIncome = async (userId: string, contribution: number, month: string) => {
    try {
      if (!budgetGroupId) {
        console.warn('No budget group ID available');
        return;
      }

      const docId = `${budgetGroupId}-${month}`;
      const docRef = doc(db, 'sharedIncomes', docId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const existingData = docSnap.data();
        const oldContribution = existingData.contributions[userId] || 0;
        const newTotal = existingData.totalAmount - oldContribution + contribution;

        await updateDoc(docRef, {
          totalAmount: newTotal,
          [`contributions.${userId}`]: contribution,
          updatedAt: new Date().toISOString(),
        });
      } else {
        await setDoc(docRef, {
          month,
          totalAmount: contribution,
          contributions: {
            [userId]: contribution,
          },
          budgetGroupId: budgetGroupId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error setting shared income:', error);
      throw error;
    }
  };

  const addIncomeEntry = async (entry: Omit<IncomeEntry, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, 'incomeEntries'), {
        ...entry,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error adding income entry:', error);
      throw error;
    }
  };

  const deleteIncomeEntry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'incomeEntries', id));
    } catch (error) {
      console.error('Error deleting income entry:', error);
      throw error;
    }
  };

  const getTotalIncome = (month: string) => {
    const baseIncome = monthlyIncome?.month === month ? monthlyIncome.amount : 0;
    const additionalIncome = incomeEntries
      .filter(e => e.date.startsWith(month))
      .reduce((sum, e) => sum + e.amount, 0);
    return baseIncome + additionalIncome;
  };

  const getAllCategories = () => {
    const customCategoryNames = customCategories.map(c => c.name);
    return [...DEFAULT_CATEGORIES, ...customCategoryNames];
  };

  const getCategoryColor = (category: string) => {
    const customCategory = customCategories.find(c => c.name === category);
    if (customCategory) return customCategory.color;
    return CATEGORY_COLORS[category] || '#AED581';
  };

  const getCategoryIcon = (category: string) => {
    const customCategory = customCategories.find(c => c.name === category);
    if (customCategory) return customCategory.icon;
    return CATEGORY_ICONS[category] || '📌';
  };

  const getBudgetUsage = (category: string) => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthExpenses = expenses.filter(
      e => e.date.startsWith(currentMonth) && e.category === category
    );

    const spent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const budget = categoryBudgets.find(b => b.category === category);

    if (!budget) {
      return { spent, limit: 0, percentage: 0, isWarning: false };
    }

    let limit = budget.limit;
    if (budget.type === 'percentage' && monthlyIncome) {
      const totalIncome = getTotalIncome(currentMonth);
      limit = (totalIncome * (budget.percentage || 0)) / 100;
    }

    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    const isWarning = percentage >= 90;

    return { spent, limit, percentage, isWarning };
  };

  return (
    <BudgetContext.Provider
      value={{
        currentUser: currentBudgetUser,
        users,
        expenses,
        sharedAccounts,
        categoryBudgets,
        customCategories,
        notifications,
        monthlyIncome,
        sharedIncome,
        incomeEntries,
        addExpense,
        deleteExpense,
        addSharedAccount,
        deleteSharedAccount,
        setCategoryBudget,
        deleteCategoryBudget,
        addCustomCategory,
        deleteCustomCategory,
        markNotificationAsRead,
        clearAllNotifications,
        setMonthlyIncome,
        setSharedIncome,
        addIncomeEntry,
        deleteIncomeEntry,
        getTotalIncome,
        getAllCategories,
        getCategoryColor,
        getCategoryIcon,
        getBudgetUsage,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
}
