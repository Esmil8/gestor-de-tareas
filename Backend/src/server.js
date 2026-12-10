import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { port } from "./config.js";

app.listen(port, '0.0.0.0', () => {
  console.log(`API lista en http://localhost:${port}`);
});
