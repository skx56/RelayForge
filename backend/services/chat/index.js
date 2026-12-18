import { serve } from "../../shared/server.js";
import routes from "./routes/chat.routes.js";
await serve(8002, routes);
