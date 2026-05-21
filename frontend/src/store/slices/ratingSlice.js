import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const submitRating = createAsyncThunk(
  'ratings/submit',
  async (ratingData, { rejectWithValue }) => {
    try {
      const response = await api.post('/ratings', ratingData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to submit rating');
    }
  }
);

export const fetchPartnerRatings = createAsyncThunk(
  'ratings/fetchPartnerRatings',
  async (partnerId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/ratings/partner/${partnerId}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch ratings');
    }
  }
);

const initialState = {
  partnerRatings: [],
  loading: false,
  submitting: false,
  success: false,
  error: null,
};

const ratingSlice = createSlice({
  name: 'ratings',
  initialState,
  reducers: {
    resetRatingState: (state) => {
      state.loading = false;
      state.submitting = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Partner Ratings
      .addCase(fetchPartnerRatings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPartnerRatings.fulfilled, (state, action) => {
        state.loading = false;
        state.partnerRatings = action.payload;
      })
      .addCase(fetchPartnerRatings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Submit Rating
      .addCase(submitRating.pending, (state) => {
        state.submitting = true;
        state.success = false;
        state.error = null;
      })
      .addCase(submitRating.fulfilled, (state, action) => {
        state.submitting = false;
        state.success = true;
        state.error = null;
      })
      .addCase(submitRating.rejected, (state, action) => {
        state.submitting = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetRatingState } = ratingSlice.actions;
export default ratingSlice.reducer;
