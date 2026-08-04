import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { api, normalizeError } from '@/lib/api';
import type { ApiError, PaginatedResponse, SignatureStyling, Template } from '@/types';

export interface FetchTemplatesParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isPublic?: boolean;
}

export interface CreateTemplatePayload {
  name: string;
  description?: string;
  category: string;
  html: string;
  fields: string[];
  styling?: Partial<SignatureStyling>;
  isPublic?: boolean;
  tags?: string[];
}

export interface UpdateTemplatePayload {
  id: string;
  data: Partial<CreateTemplatePayload & { status: Template['status'] }>;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TemplateState {
  templates: Template[];
  categories: string[];
  currentTemplate: Template | null;
  isLoading: boolean;
  error: ApiError | null;
  pagination: PaginationState;
}

const initialState: TemplateState = {
  templates: [],
  categories: [],
  currentTemplate: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchTemplates = createAsyncThunk<
  PaginatedResponse<Template>,
  FetchTemplatesParams | void,
  { rejectValue: ApiError }
>('templates/fetchTemplates', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get<PaginatedResponse<Template>>('/templates', {
      params: params ?? undefined,
    });
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const fetchTemplate = createAsyncThunk<Template, string, { rejectValue: ApiError }>(
  'templates/fetchTemplate',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get<Template>(`/templates/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const createTemplate = createAsyncThunk<
  Template,
  CreateTemplatePayload,
  { rejectValue: ApiError }
>('templates/createTemplate', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<Template>('/templates', payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const updateTemplate = createAsyncThunk<
  Template,
  UpdateTemplatePayload,
  { rejectValue: ApiError }
>('templates/updateTemplate', async ({ id, data: payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch<Template>(`/templates/${id}`, payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const deleteTemplate = createAsyncThunk<string, string, { rejectValue: ApiError }>(
  'templates/deleteTemplate',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/templates/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const fetchCategories = createAsyncThunk<string[], void, { rejectValue: ApiError }>(
  'templates/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<string[]>('/templates/categories');
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

const templateThunks = [
  fetchTemplates,
  fetchTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  fetchCategories,
] as const;

const templateSlice = createSlice({
  name: 'templates',
  initialState,
  reducers: {
    clearTemplateError(state) {
      state.error = null;
    },
    clearCurrentTemplate(state) {
      state.currentTemplate = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.templates = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchTemplate.fulfilled, (state, action) => {
        state.currentTemplate = action.payload;
      })
      .addCase(createTemplate.fulfilled, (state, action) => {
        state.templates.unshift(action.payload);
        state.currentTemplate = action.payload;
        state.pagination.total += 1;
      })
      .addCase(updateTemplate.fulfilled, (state, action) => {
        const index = state.templates.findIndex((template) => template._id === action.payload._id);
        if (index !== -1) {
          state.templates[index] = action.payload;
        }
        if (state.currentTemplate?._id === action.payload._id) {
          state.currentTemplate = action.payload;
        }
      })
      .addCase(deleteTemplate.fulfilled, (state, action) => {
        state.templates = state.templates.filter((template) => template._id !== action.payload);
        if (state.currentTemplate?._id === action.payload) {
          state.currentTemplate = null;
        }
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addMatcher(isPending(...templateThunks), (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...templateThunks), (state) => {
        state.isLoading = false;
      })
      .addMatcher(isRejected(...templateThunks), (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? { message: action.error.message || 'An unexpected error occurred.' };
      });
  },
});

export const { clearTemplateError, clearCurrentTemplate } = templateSlice.actions;
export default templateSlice.reducer;
