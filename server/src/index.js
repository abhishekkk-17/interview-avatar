import "dotenv/config";
import { createApp } from "./app.js";
import { gemini } from "./ai.js";

const PORT = process.env.PORT || 5003;
if (!process.env.GEMINI_API_KEY) console.warn("Warning: GEMINI_API_KEY is not set. AI routes will fail.");

const app = createApp({ ai: gemini, clientUrl: process.env.CLIENT_URL || "http://localhost:5173" });
app.listen(PORT, () => console.log(`Interview Avatar API running on port ${PORT}`));
