import api from "../utils/axios";
export default async function createConversation() {
  return (await api.post("/chat/create-conversation")).data;
}
