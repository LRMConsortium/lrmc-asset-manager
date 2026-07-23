import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserMode = 'rider' | 'driver';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  vehicleInfo?: string;
  walletCents: number;
}

interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  vehicleInfo?: string;
  mode: UserMode;
}

interface AppContextType {
  user: User | null;
  mode: UserMode | null;
  isLoading: boolean;
  login: (email: string, password: string, mode: UserMode) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  switchMode: (mode: UserMode) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const KEYS = {
  USER: 'ususu_user',
  USERS: 'ususu_users',
  MODE: 'ususu_mode',
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<UserMode | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [userJson, savedMode] = await Promise.all([
          AsyncStorage.getItem(KEYS.USER),
          AsyncStorage.getItem(KEYS.MODE),
        ]);
        if (userJson) setUser(JSON.parse(userJson));
        if (savedMode) setMode(savedMode as UserMode);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function login(email: string, _password: string, loginMode: UserMode) {
    const usersJson = await AsyncStorage.getItem(KEYS.USERS);
    const users: User[] = usersJson ? JSON.parse(usersJson) : [];
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) throw new Error('Account not found. Please register first.');
    await AsyncStorage.multiSet([[KEYS.USER, JSON.stringify(found)], [KEYS.MODE, loginMode]]);
    setUser(found);
    setMode(loginMode);
  }

  async function register(data: RegisterData) {
    const usersJson = await AsyncStorage.getItem(KEYS.USERS);
    const users: User[] = usersJson ? JSON.parse(usersJson) : [];
    if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser: User = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      name: data.name,
      email: data.email,
      phone: data.phone,
      rating: 5.0,
      vehicleInfo: data.vehicleInfo,
      walletCents: 50000,
    };
    users.push(newUser);
    await AsyncStorage.multiSet([
      [KEYS.USERS, JSON.stringify(users)],
      [KEYS.USER, JSON.stringify(newUser)],
      [KEYS.MODE, data.mode],
    ]);
    setUser(newUser);
    setMode(data.mode);
  }

  async function logout() {
    await AsyncStorage.multiRemove([KEYS.USER, KEYS.MODE]);
    setUser(null);
    setMode(null);
  }

  async function switchMode(newMode: UserMode) {
    await AsyncStorage.setItem(KEYS.MODE, newMode);
    setMode(newMode);
  }

  return (
    <AppContext.Provider value={{ user, mode, isLoading, login, register, logout, switchMode }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
