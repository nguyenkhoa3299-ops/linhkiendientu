import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '../types/store';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (email: string, role: UserRole) => boolean;
  logout: () => void;
  deposit: (amount: number) => void;
  deductBalance: (amount: number) => boolean;
  updateUserStatus: (id: string, status: 'active' | 'suspended') => void;
  updateUserRole: (id: string, role: UserRole) => void;
  registerUser: (name: string, email: string, role: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_USERS: User[] = [
  {
    id: 'u-1',
    name: 'Nguyễn Văn A (User)',
    email: 'user@example.com',
    role: 'user',
    balance: 5000000, // 5,000,000 VND
    status: 'active',
    dateRegistered: '2026-01-15'
  },
  {
    id: 'u-2',
    name: 'Trần Thị B (User)',
    email: 'user2@example.com',
    role: 'user',
    balance: 1200000, // 1,200,000 VND
    status: 'active',
    dateRegistered: '2026-02-20'
  },
  {
    id: 'u-3',
    name: 'Phạm Văn C (Suspended)',
    email: 'suspended@example.com',
    role: 'user',
    balance: 0,
    status: 'suspended',
    dateRegistered: '2026-03-01'
  },
  {
    id: 'a-1',
    name: 'Lê Minh Admin (Admin)',
    email: 'admin@example.com',
    role: 'admin',
    balance: 0, // Admin does not have balance/buying capabilities
    status: 'active',
    dateRegistered: '2025-12-01'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('electro_users');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('electro_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Sync users to localStorage
  useEffect(() => {
    localStorage.setItem('electro_users', JSON.stringify(users));
  }, [users]);

  // Sync currentUser to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('electro_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('electro_current_user');
    }
  }, [currentUser]);

  const login = (email: string, role: UserRole): boolean => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (!user) {
      // If user doesn't exist but matches defaults, register them
      const name = role === 'admin' ? 'Admin Manager' : 'New Customer';
      const newUser: User = {
        id: `u-${Date.now()}`,
        name,
        email,
        role,
        balance: role === 'user' ? 2000000 : 0, // Give 2M VND to new users
        status: 'active',
        dateRegistered: new Date().toISOString().split('T')[0]
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      return true;
    }

    if (user.status === 'suspended') {
      return false; // Cannot log in
    }

    setCurrentUser(user);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const deposit = (amount: number) => {
    if (!currentUser || currentUser.role !== 'user') return;
    
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        const newBalance = u.balance + amount;
        setCurrentUser({ ...u, balance: newBalance });
        return { ...u, balance: newBalance };
      }
      return u;
    });
    setUsers(updatedUsers);
  };

  const deductBalance = (amount: number): boolean => {
    if (!currentUser || currentUser.role !== 'user') return false;
    if (currentUser.balance < amount) return false;

    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        const newBalance = u.balance - amount;
        setCurrentUser({ ...u, balance: newBalance });
        return { ...u, balance: newBalance };
      }
      return u;
    });
    setUsers(updatedUsers);
    return true;
  };

  const updateUserStatus = (id: string, status: 'active' | 'suspended') => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated = { ...u, status };
        // If updating the currently logged-in user, sync current user state too
        if (currentUser && currentUser.id === id) {
          if (status === 'suspended') {
            setCurrentUser(null); // Log out suspended user
          } else {
            setCurrentUser(updated);
          }
        }
        return updated;
      }
      return u;
    }));
  };

  const updateUserRole = (id: string, role: UserRole) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated = { ...u, role, balance: role === 'admin' ? 0 : u.balance || 1000000 };
        if (currentUser && currentUser.id === id) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  const registerUser = (name: string, email: string, role: UserRole): boolean => {
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return false;

    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      role,
      balance: role === 'user' ? 1000000 : 0,
      status: 'active',
      dateRegistered: new Date().toISOString().split('T')[0]
    };

    setUsers(prev => [...prev, newUser]);
    return true;
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      users,
      login,
      logout,
      deposit,
      deductBalance,
      updateUserStatus,
      updateUserRole,
      registerUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
