import { config } from "dotenv";
import { resolve } from "path";
const envPath = resolve(`./config/.env.${process.env.NODE_ENV}`);
config({ path: envPath });
const APP_NAME = process.env.APP_NAME;
const DB_URI = process.env.DB_URI;
const PORT = process.env.PORT;
const ENCRYPTION_SECRET_KEY = Buffer.from(
  process.env.ENCRYPTION_SECRET_KEY,
  "base64",
);
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const REFRESH_TOKEN_EXPIRATION_AFTER =
  process.env.REFRESH_TOKEN_EXPIRATION_AFTER;
const ACCESS_TOKEN_EXPIRATION_AFTER = process.env.ACCESS_TOKEN_EXPIRATION_AFTER;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const REDIS_URI = process.env.REDIS_URI;
const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
const EMAIL_APP = process.env.EMAIL_APP;

const DUMMY_PASSWORD = process.env.DUMMY_PASSWORD;


const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS.split(",");

export {
  APP_NAME,
  DB_URI,
  PORT,
  ENCRYPTION_SECRET_KEY,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
  GOOGLE_CLIENT_ID,
  REFRESH_TOKEN_EXPIRATION_AFTER,
  ACCESS_TOKEN_EXPIRATION_AFTER,
  REDIS_URI,
  EMAIL_APP_PASSWORD,
  EMAIL_APP,
  DUMMY_PASSWORD,
  ALLOWED_ORIGINS,
};
