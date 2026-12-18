import api from "../utils/axios";
import { update } from "../redux/store";
export const getCurrentUser = () => async (dispatch) => {
  const { data: user } = await api.get("/auth/me");
  dispatch(update({ user }));
};
export const loadChats = () => async (dispatch) => {
  const { data: conversations } = await api.get("/chat/get-conversations");
  dispatch(update({ conversations }));
};
