import { createSlice } from "@reduxjs/toolkit";
import { select, update } from "./actions";
const conversationSlice = createSlice({
  name: "conversation",
  initialState: { selected: null, conversations: [] },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(select, (state, { payload }) => {
        state.selected = payload;
      })
      .addCase(update, (state, { payload }) => {
        if ("selected" in payload) state.selected = payload.selected;
        if (payload.conversations) state.conversations = payload.conversations;
      }),
});
export default conversationSlice.reducer;
