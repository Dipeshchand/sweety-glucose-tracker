import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import readingsReducer from "../features/readings/readingSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    readings: readingsReducer,
  },
});