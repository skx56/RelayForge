import { serve } from "../../shared/server.js";
import routes from "./routes/agent.routes.js";
await serve(8003, routes);
