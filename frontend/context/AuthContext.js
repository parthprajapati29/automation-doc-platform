/**
 * Auth context - user state, login, register, logout, token persistence.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setAuthToken } from '../services/api';

const STORAGE_KEY = '@auth_user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (data.token) {
            setAuthToken(data.token);
            setUser({ _id: data._id, email: data.email, name: data.name });
          }
        }
      } catch (e) {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAuthToken(data.token);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      _id: data._id,
      email: data.email,
      name: data.name,
      token: data.token,
    }));
    setUser({ _id: data._id, email: data.email, name: data.name });
    return data;
  };

  const register = async (email, password, name) => {
    const { data } = await api.post('/auth/register', { email, password, name: name || '' });
    setAuthToken(data.token);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      _id: data._id,
      email: data.email,
      name: data.name,
      token: data.token,
    }));
    setUser({ _id: data._id, email: data.email, name: data.name });
    return data;
  };

  const logout = async () => {
    setAuthToken(null);
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
