import { serve } from "../../shared/server.js";
import routes from "./routes/auth.routes.js";
await serve(8001, routes);
