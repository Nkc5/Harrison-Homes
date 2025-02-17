import express from "express";
import { config } from "dotenv";
import cors from "cors";
import "./config/db.js";
import { errorHandler } from "./utils/customError.js";
import projectRouter from "./routes/project_route.js";

config();

const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cors());

app.use("/api/v1", projectRouter);

app.use(errorHandler);

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

const PORT = process.env.PORT;
app.listen(PORT, async () => {
  console.log("server running in port: ", PORT);
});
