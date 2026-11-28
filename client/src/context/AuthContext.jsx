import { createContext, useContext, useReducer, useEffect } from 'react';
import { getMe } from '../services/api';

const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem('airaware_user') || 'null'),
  token: localStorage.getItem('airaware_token') || null,
  loading: false,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('airaware_token', action.payload.token);
      localStorage.setItem('airaware_user', JSON.stringify(action.payload.user));
      return { ...state, user: action.payload.user, token: action.payload.token, loading: false };
    case 'LOGOUT':
      localStorage.removeItem('airaware_token');
      localStorage.removeItem('airaware_user');
      return { user: null, token: null, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'UPDATE_USER':
      localStorage.setItem('airaware_user', JSON.stringify(action.payload));
      return { ...state, user: action.payload };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (state.token) {
      getMe()
        .then(res => dispatch({ type: 'UPDATE_USER', payload: res.data.data.user }))
        .catch(() => dispatch({ type: 'LOGOUT' }));
    }
  }, [state.token]);

  const logout = () => dispatch({ type: 'LOGOUT' });
  const loginSuccess = (data) => dispatch({ type: 'LOGIN_SUCCESS', payload: data });

  return (
    <AuthContext.Provider value={{ ...state, logout, loginSuccess }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
