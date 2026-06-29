import "dotenv/config";
import app from "./app";
import { startPollingJob } from "./jobs/polling.job";

const PORT = process.env.PORT ?? 4000;

app.listen(PORT, () => {
  console.log(`SmartTrack API running on http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== "test") {
    startPollingJob();
  }
});
