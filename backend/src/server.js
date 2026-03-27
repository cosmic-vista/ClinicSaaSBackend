import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT;

connectDB();
console.log("Server file loaded");
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
// nodemon restart trigger
