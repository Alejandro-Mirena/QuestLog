import { join } from "node:path";

import { createApp } from "./app";
import { buildSeed } from "./reviews/seed";
import { ReviewStore } from "./reviews/store";

const port = Number(process.env.PORT ?? 3001);
const dataFile =
  process.env.QUESTLOG_DATA_FILE ?? join(__dirname, "..", "data", "reviews.json");

const store = new ReviewStore(dataFile, buildSeed());
const app = createApp(store);

app.listen(port, () => {
  console.log(`QuestLog API escuchando en http://127.0.0.1:${port}/api`);
  console.log(`Datos: ${dataFile}`);
});
