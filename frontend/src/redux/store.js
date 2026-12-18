import {
  configureStore,
  createSlice,
  combineReducers,
  createSelector,
} from "@reduxjs/toolkit";
import user from "./userSlice";
import conversation from "./conversationSlice";
import messages from "./messageSlice";
import { reset, update, select } from "./actions";
export { reset, update, select };
export { append } from "./messageSlice";
const ui = createSlice({
  name: "ui",
  initialState: {
    agent: "auto",
    collapsed: window.innerWidth < 800,
    artifact: null,
    error: "",
    busy: false,
  },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(select, (state) => {
        state.artifact = null;
        state.error = "";
      })
      .addCase(update, (state, { payload }) => {
        for (const key of Object.keys(state))
          if (key in payload) state[key] = payload[key];
      }),
}).reducer;
const root = combineReducers({ user, conversation, messages, ui });
export const selectChat = createSelector(
  [(s) => s.user, (s) => s.conversation, (s) => s.messages, (s) => s.ui],
  (user, conversation, messages, ui) => ({
    user,
    messages,
    ...conversation,
    ...ui,
  }),
);
export default configureStore({
  reducer: (state, action) =>
    root(reset.match(action) ? undefined : state, action),
});
