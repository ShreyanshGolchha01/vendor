'use client';

import { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext(null);

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload, loaded: true };
    case 'LOGOUT':
      return { user: null, loaded: true };
    case 'LOADED':
      return { ...state, loaded: true };
    default:
      return state;
  }
};

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, loaded: false });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    dispatch({
      type: stored ? 'LOGIN' : 'LOADED',
      payload: stored ? JSON.parse(stored) : null,
    });
  }, []);

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    dispatch({ type: 'LOGIN', payload: userData });
  };

  const logout = () => {
    localStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
  };

  if (!state.loaded) return null;

  return (
    <AuthContext.Provider value={{ user: state.user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}