import { createSlice } from "@reduxjs/toolkit";
import { update } from "./actions";
export default createSlice({
  name: "user",
  initialState: null,
  reducers: {},
  extraReducers: (builder) =>
    builder.addCase(update, (state, { payload }) => payload.user || state),
}).reducer;
