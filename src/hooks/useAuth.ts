import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  login as loginUser,
  logout as logoutUser,
  loadSession,
  register as registerUser,
} from '@/store/slices/authSlice';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, company, isAuthenticated, isLoading, sessionChecked, error } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (!sessionChecked) {
      dispatch(loadSession());
    }
  }, [sessionChecked]);

  const login = useCallback(
    (email: string, password: string) => dispatch(loginUser({ email, password })),
    [dispatch]
  );

  const register = useCallback(
    (data: { companyName: string; firstName: string; lastName: string; email: string; password: string }) =>
      dispatch(registerUser(data)),
    [dispatch]
  );

  const logout = useCallback(() => dispatch(logoutUser()), [dispatch]);

  const can = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.role === 'super_admin' || user.role === 'company_admin') return true;
      return false;
    },
    [user]
  );

  const hasRole = useCallback(
    (...roles: string[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  return {
    user,
    company,
    isAuthenticated,
    isLoading,
    sessionChecked,
    error,
    login,
    register,
    logout,
    can,
    hasRole,
  };
}
