import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { api, normalizeError } from '@/lib/api';
import type { ApiError, PaginatedResponse, User, UserRole } from '@/types';

export interface FetchUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: User['status'];
  department?: string;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  jobTitle?: string;
  department?: string;
  phone?: string;
}

export interface UpdateUserPayload {
  id: string;
  data: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    jobTitle: string;
    department: string;
    phone: string;
    status: User['status'];
    signatureId: string;
  }>;
}

export interface InviteUsersPayload {
  emails: string[];
  role: UserRole;
}

export type BulkUserAction = 'delete' | 'activate' | 'deactivate' | 'suspend';

export interface BulkUserActionPayload {
  ids: string[];
  action: BulkUserAction;
}

export interface BulkUserActionResult {
  ids: string[];
  action: BulkUserAction;
  users?: User[];
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserState {
  users: User[];
  currentUser: User | null;
  isLoading: boolean;
  error: ApiError | null;
  pagination: PaginationState;
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchUsers = createAsyncThunk<
  PaginatedResponse<User>,
  FetchUsersParams | void,
  { rejectValue: ApiError }
>('users/fetchUsers', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get<PaginatedResponse<User>>('/users', {
      params: params ?? undefined,
    });
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const fetchUser = createAsyncThunk<User, string, { rejectValue: ApiError }>(
  'users/fetchUser',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get<User>(`/users/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const createUser = createAsyncThunk<User, CreateUserPayload, { rejectValue: ApiError }>(
  'users/createUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<User>('/users', payload);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const updateUser = createAsyncThunk<User, UpdateUserPayload, { rejectValue: ApiError }>(
  'users/updateUser',
  async ({ id, data: payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch<User>(`/users/${id}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const deleteUser = createAsyncThunk<string, string, { rejectValue: ApiError }>(
  'users/deleteUser',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const inviteUsers = createAsyncThunk<User[], InviteUsersPayload, { rejectValue: ApiError }>(
  'users/inviteUsers',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<User[]>('/users/invite', payload);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const bulkAction = createAsyncThunk<
  BulkUserActionResult,
  BulkUserActionPayload,
  { rejectValue: ApiError }
>('users/bulkAction', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<{ users?: User[] }>('/users/bulk', payload);
    return { ids: payload.ids, action: payload.action, users: data.users };
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

const userThunks = [
  fetchUsers,
  fetchUser,
  createUser,
  updateUser,
  deleteUser,
  inviteUsers,
  bulkAction,
] as const;

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearUserError(state) {
      state.error = null;
    },
    clearCurrentUser(state) {
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.currentUser = action.payload;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.unshift(action.payload);
        state.pagination.total += 1;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex((user) => user._id === action.payload._id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.currentUser?._id === action.payload._id) {
          state.currentUser = action.payload;
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((user) => user._id !== action.payload);
        if (state.currentUser?._id === action.payload) {
          state.currentUser = null;
        }
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(inviteUsers.fulfilled, (state, action) => {
        state.users = [...action.payload, ...state.users];
        state.pagination.total += action.payload.length;
      })
      .addCase(bulkAction.fulfilled, (state, action) => {
        const { ids, action: appliedAction, users } = action.payload;
        if (appliedAction === 'delete') {
          state.users = state.users.filter((user) => !ids.includes(user._id));
          state.pagination.total = Math.max(0, state.pagination.total - ids.length);
          return;
        }
        if (users && users.length > 0) {
          const usersById = new Map(users.map((user) => [user._id, user]));
          state.users = state.users.map((user) => usersById.get(user._id) ?? user);
        }
      })
      .addMatcher(isPending(...userThunks), (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...userThunks), (state) => {
        state.isLoading = false;
      })
      .addMatcher(isRejected(...userThunks), (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? { message: action.error.message || 'An unexpected error occurred.' };
      });
  },
});

export const { clearUserError, clearCurrentUser } = userSlice.actions;
export default userSlice.reducer;
