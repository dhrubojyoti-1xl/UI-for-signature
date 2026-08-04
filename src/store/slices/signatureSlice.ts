import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { api, normalizeError } from '@/lib/api';
import type { ApiError, PaginatedResponse, Signature, SignatureFields, SignatureStyling } from '@/types';

export interface FetchSignaturesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Signature['status'];
  userId?: string;
}

export interface CreateSignaturePayload {
  name: string;
  userId?: string;
  templateId?: string;
  fields: SignatureFields;
  styling?: Partial<SignatureStyling>;
}

export interface UpdateSignaturePayload {
  id: string;
  data: Partial<{
    name: string;
    userId: string;
    fields: SignatureFields;
    styling: Partial<SignatureStyling>;
    status: Signature['status'];
  }>;
}

export interface DeploySignaturePayload {
  id: string;
  targetUserIds?: string[];
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SignatureState {
  signatures: Signature[];
  currentSignature: Signature | null;
  isLoading: boolean;
  error: ApiError | null;
  pagination: PaginationState;
}

const initialState: SignatureState = {
  signatures: [],
  currentSignature: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchSignatures = createAsyncThunk<
  PaginatedResponse<Signature>,
  FetchSignaturesParams | void,
  { rejectValue: ApiError }
>('signatures/fetchSignatures', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get<PaginatedResponse<Signature>>('/signatures', {
      params: params ?? undefined,
    });
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const fetchSignature = createAsyncThunk<Signature, string, { rejectValue: ApiError }>(
  'signatures/fetchSignature',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get<Signature>(`/signatures/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const createSignature = createAsyncThunk<
  Signature,
  CreateSignaturePayload,
  { rejectValue: ApiError }
>('signatures/createSignature', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<Signature>('/signatures', payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const updateSignature = createAsyncThunk<
  Signature,
  UpdateSignaturePayload,
  { rejectValue: ApiError }
>('signatures/updateSignature', async ({ id, data: payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch<Signature>(`/signatures/${id}`, payload);
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const deleteSignature = createAsyncThunk<string, string, { rejectValue: ApiError }>(
  'signatures/deleteSignature',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/signatures/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

export const deploySignature = createAsyncThunk<
  Signature,
  DeploySignaturePayload,
  { rejectValue: ApiError }
>('signatures/deploySignature', async ({ id, targetUserIds }, { rejectWithValue }) => {
  try {
    const { data } = await api.post<Signature>(`/signatures/${id}/deploy`, { targetUserIds });
    return data;
  } catch (error) {
    return rejectWithValue(normalizeError(error));
  }
});

export const duplicateSignature = createAsyncThunk<Signature, string, { rejectValue: ApiError }>(
  'signatures/duplicateSignature',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.post<Signature>(`/signatures/${id}/duplicate`);
      return data;
    } catch (error) {
      return rejectWithValue(normalizeError(error));
    }
  }
);

const signatureThunks = [
  fetchSignatures,
  fetchSignature,
  createSignature,
  updateSignature,
  deleteSignature,
  deploySignature,
  duplicateSignature,
] as const;

const signatureSlice = createSlice({
  name: 'signatures',
  initialState,
  reducers: {
    clearSignatureError(state) {
      state.error = null;
    },
    clearCurrentSignature(state) {
      state.currentSignature = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSignatures.fulfilled, (state, action) => {
        state.signatures = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchSignature.fulfilled, (state, action) => {
        state.currentSignature = action.payload;
      })
      .addCase(createSignature.fulfilled, (state, action) => {
        state.signatures.unshift(action.payload);
        state.currentSignature = action.payload;
        state.pagination.total += 1;
      })
      .addCase(updateSignature.fulfilled, (state, action) => {
        const index = state.signatures.findIndex((signature) => signature._id === action.payload._id);
        if (index !== -1) {
          state.signatures[index] = action.payload;
        }
        if (state.currentSignature?._id === action.payload._id) {
          state.currentSignature = action.payload;
        }
      })
      .addCase(deploySignature.fulfilled, (state, action) => {
        const index = state.signatures.findIndex((signature) => signature._id === action.payload._id);
        if (index !== -1) {
          state.signatures[index] = action.payload;
        }
        if (state.currentSignature?._id === action.payload._id) {
          state.currentSignature = action.payload;
        }
      })
      .addCase(deleteSignature.fulfilled, (state, action) => {
        state.signatures = state.signatures.filter((signature) => signature._id !== action.payload);
        if (state.currentSignature?._id === action.payload) {
          state.currentSignature = null;
        }
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(duplicateSignature.fulfilled, (state, action) => {
        state.signatures.unshift(action.payload);
        state.pagination.total += 1;
      })
      .addMatcher(isPending(...signatureThunks), (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...signatureThunks), (state) => {
        state.isLoading = false;
      })
      .addMatcher(isRejected(...signatureThunks), (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? { message: action.error.message || 'An unexpected error occurred.' };
      });
  },
});

export const { clearSignatureError, clearCurrentSignature } = signatureSlice.actions;
export default signatureSlice.reducer;
