import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { api, setAccessToken, normalizeError } from '@/lib/api';
import type { ApiError, AuthResponse, Company, User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  domain?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface GoogleAuthPayload {
  idToken: string;
}

export type UpdateProfilePayload = Partial<
  Pick<User, 'firstName' | 'lastName' | 'phone' | 'jobTitle' | 'department' | 'avatar'>
>;

export interface SessionResponse {
  user: User;
  company?: Company;
}

export interface MessageResponse {
  message: string;
}

export interface AuthState {
  user: User | null;
  company: Company | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionChecked: boolean;
  error: ApiError | null;
}

const initialState: AuthState = {
  user: null,
  company: null,
  isAuthenticated: false,
  isLoading: false,
  sessionChecked: false,
  error: null,
};

export const login = createAsyncThunk<AuthResponse, LoginPayload, { rejectValue: ApiError }>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', payload);
      setAccessToken(data.accessToken);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const register = createAsyncThunk<AuthResponse, RegisterPayload, { rejectValue: ApiError }>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthResponse>('/auth/register', payload);
      setAccessToken(data.accessToken);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const forgotPassword = createAsyncThunk<
  MessageResponse,
  ForgotPasswordPayload,
  { rejectValue: ApiError }
>('auth/forgotPassword', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<MessageResponse>('/auth/forgot-password', payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const resetPassword = createAsyncThunk<
  MessageResponse,
  ResetPasswordPayload,
  { rejectValue: ApiError }
>('auth/resetPassword', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<MessageResponse>('/auth/reset-password', payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const loadSession = createAsyncThunk<SessionResponse, void, { rejectValue: ApiError }>(
  'auth/loadSession',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<SessionResponse>('/auth/me');
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const logout = createAsyncThunk<void, void, { rejectValue: ApiError }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/auth/logout');
      setAccessToken(null);
    } catch (error) {
      setAccessToken(null);
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const googleAuth = createAsyncThunk<AuthResponse, GoogleAuthPayload, { rejectValue: ApiError }>(
  'auth/googleAuth',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthResponse>('/auth/google', payload);
      setAccessToken(data.accessToken);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const updateProfile = createAsyncThunk<User, UpdateProfilePayload, { rejectValue: ApiError }>(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.patch<User>('/auth/profile', payload);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const changePassword = createAsyncThunk<
  MessageResponse,
  ChangePasswordPayload,
  { rejectValue: ApiError }
>('auth/changePassword', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<MessageResponse>('/auth/change-password', payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

const authThunks = [
  login,
  register,
  forgotPassword,
  resetPassword,
  loadSession,
  logout,
  googleAuth,
  updateProfile,
  changePassword,
] as const;

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    resetAuthState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.company = action.payload.company ?? state.company;
        state.isAuthenticated = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.company = action.payload.company ?? state.company;
        state.isAuthenticated = true;
      })
      .addCase(googleAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.company = action.payload.company ?? state.company;
        state.isAuthenticated = true;
      })
      .addCase(loadSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.company = action.payload.company ?? state.company;
        state.isAuthenticated = true;
        state.sessionChecked = true;
      })
      .addCase(loadSession.rejected, (state) => {
        state.user = null;
        state.company = null;
        state.isAuthenticated = false;
        state.sessionChecked = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addMatcher(isPending(...authThunks), (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...authThunks), (state) => {
        state.isLoading = false;
      })
      .addMatcher(isRejected(...authThunks), (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? { message: action.error.message || 'An unexpected error occurred.' };
      });
  },
});

export const { clearAuthError, resetAuthState } = authSlice.actions;
export default authSlice.reducer;
