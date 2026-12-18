import { createSlice } from "@reduxjs/toolkit";
import { select, update } from "./actions";
const messageSlice = createSlice({
  name: "message",
  initialState: [],
  reducers: {
    append: (state, { payload }) => {
      state.push(payload);
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(select, () => [])
      .addCase(update, (state, { payload }) => payload.messages || state),
});
export const { append } = messageSlice.actions;
export default messageSlice.reducer;
