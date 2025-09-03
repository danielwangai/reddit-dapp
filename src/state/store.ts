import {configureStore} from "@reduxjs/toolkit";
import communityReducer from "@/state/communitySlice";
import postReducer from "@/state/postSlice";

export const store = configureStore({
  reducer: {
    community: communityReducer,
    post: postReducer,
  },
  devTools: process.env.NODE_ENV !== "production", // optional, enables Redux DevTools
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
