
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getReadings,
  createReading,
  updateReading,
  deleteReading,
  getDailyReport,
} from "../../services/readingService";

export const fetchReadings = createAsyncThunk(
  "readings/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getReadings();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch readings"
      );
    }
  }
);

export const fetchDailyReport = createAsyncThunk(
  "readings/fetchDailyReport",
  async (date, { rejectWithValue }) => {
    try {
      return await getDailyReport(date);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch daily report"
      );
    }
  }
);

export const addReading = createAsyncThunk(
  "readings/add",
  async (readingData, { rejectWithValue }) => {
    try {
      return await createReading(readingData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to add reading"
      );
    }
  }
);

export const editReading = createAsyncThunk(
  "readings/update",
  async ({ id, readingData }, { rejectWithValue }) => {
    try {
      return await updateReading(id, readingData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update reading"
      );
    }
  }
);

export const removeReading = createAsyncThunk(
  "readings/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteReading(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to delete reading"
      );
    }
  }
);

const readingsSlice = createSlice({
  name: "readings",
  initialState: {
    items: [],
    dailyReport: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearReadingError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReadings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReadings.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.readings;
      })
      .addCase(fetchReadings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDailyReport.fulfilled, (state, action) => {
        state.dailyReport = action.payload.report;
      })
      .addCase(fetchDailyReport.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(addReading.fulfilled, (state, action) => {
        state.items.push(action.payload.reading);
      })
      .addCase(addReading.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(editReading.fulfilled, (state, action) => {
        state.items = state.items.map((reading) =>
          reading.id === action.payload.reading.id
            ? action.payload.reading
            : reading
        );
      })
      .addCase(editReading.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(removeReading.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (reading) => reading.id !== action.payload
        );
      })
      .addCase(removeReading.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearReadingError } = readingsSlice.actions;
export default readingsSlice.reducer;
