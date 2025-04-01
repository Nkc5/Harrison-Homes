import express from "express";
import { config } from "dotenv";
import cors from "cors";
import "./config/db.js";
import { errorHandler } from "./utils/customError.js";
import projectRouter from "./routes/project_route.js";
import propertyRouter from "./routes/property_route.js";
import useSubmissionRouter from "./routes/user_submission_route.js";
import blogRouter from "./routes/blog_route.js";
import testimonialRouter from "./routes/testimonial_route.js";
import heroRouter from "./routes/hero_route.js";
import userRouter from "./routes/user_route.js";
import serviceRouter from "./routes/service_route.js";
import latestRouter from "./routes/latest_project_route.js";
import faqRouter from "./routes/faq_route.js";
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc  from 'swagger-jsdoc';
import {options} from './config/swagger.js'


config();

const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cors());


const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));


app.use("/api/v1", projectRouter);
app.use("/api/v2", propertyRouter);
app.use("/api/v3", useSubmissionRouter);
app.use("/api/v4", blogRouter);
app.use("/api/v5", testimonialRouter);
app.use("/api/v6", heroRouter);
app.use("/api/v7", userRouter);
app.use("/api/v8", serviceRouter);
app.use("/api/v9", latestRouter);
app.use("/api/v10", faqRouter);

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
