import express from "express";
import { ALLOWED_ORIGINS, PORT } from "../config/config.service.js";
import {
  globalErrorHandler,
  notFoundException,
  successResponse,
} from "./common/utils/index.js";
import { connectDB, connectRedis, redisClient } from "./DB/index.js";
import { authRouter, userRouter, messageRouter } from "./modules/index.js";
import cors from "cors";
import { DEL, KEYS } from "./common/services/redis.service.js";
import { resolve } from "node:path";
import helmet from "helmet";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import RedisStore from "rate-limit-redis";
export default async function bootstrap() {
  // Connecting to the database
  await connectDB();
  // Connecting to Redis database
  await connectRedis();
  // Creating express app.
  const app = express();
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req, res) => {
      const ip = ipKeyGenerator(req.ip, 56);
      return `${ip} ${req.method} ${req.originalUrl}`;
    },
    store: new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
    }),
  });
  const corsOptions = {
    origin: function (origin, callback) {
      if (origin) {
        const allowedOrigins = ALLOWED_ORIGINS;

        if (!allowedOrigins.includes(origin)) {
          return callback(new Error("Not allowed by CORS"));
        }
      }
      callback(null, true);
    },
  };
  app.set("trust proxy", true);

  //Converting buffer data to JSON.
  app.use(limiter, cors(corsOptions), helmet(), express.json());

  // Welcome route
  app.get("/", (req, res) => {
    return successResponse({
      res,
      message: "Welcome to Saraha App api",
      statusCode: 200,
    });
  });

  // Handling authentication controller
  app.use("/auth", authRouter);

  // Handling user controller
  app.use("/user", userRouter);

  // Handling message controller
  app.use("/message", messageRouter);

  app.use("/uploads", express.static(resolve("./uploads")));

  // Handling non existent routes
  app.all("{/*dummy}", (req, res) => {
    throw notFoundException("Invalid Route");
  });

  // Express 5 error Handler
  app.use(globalErrorHandler);

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
