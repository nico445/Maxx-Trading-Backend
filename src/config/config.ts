import dotenv from "dotenv";
import { Config } from "../interfaces/config/ConfigInterfaces.js";
dotenv.config();

// Creamos el objeto de configuración con los valores de las variables de entorno
const config: Config = {
  port: {
    port: Number(process.env.PORT) || 3001,
  },
  url_back: {
    url_base: process.env.URL_BACKEND || "",
    url_large_trader: process.env.CLIENT_AUTH_URL_LARGE_TRADER || "",
    url_maxx_merghetti: process.env.CLIENT_AUTH_URL_MAXX_MERGHETTI || "",
  },
  superadmin: {
    email: process.env.SUPERADMIN_EMAIL || "",
    password: process.env.SUPERADMIN_PASSWORD || "",
  },
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "repaso",
    environment: process.env.NODE_ENV || "production",
  },
  google: {
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
  },
  nodemailer: {
    email: process.env.EMAIL || "",
    app_password: process.env.APP_PASSWORD || "",
  },
  jwt: {
    secret_key: process.env.JWT_SECRET || "",
  },
  cludinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
    apy_key: process.env.CLOUDINARY_API_KEY || "",
    secret_key: process.env.CLOUDINARY_API_SECRET_KEY || "",
    url: process.env.CLOUDINARY_URL || "",
  },
  stripe: {
    private_key: process.env.STRIPE_PRIVATE_KEY || "",
    endpoint_secret: process.env.ENDPOINT_SECRET || "",
  },
  twilio: {
    accountSid: process.env.ACCOUNT_SID || "",
    authToken: process.env.AUTH_TOKEN || "",
    fromPhone: process.env.FROM_PHONE || "",
  },
  redis: {
    url: process.env.REDIS_URL || "",
  },
  code: {
    send_message: process.env.CODE_TO_SEND_MESSAGE || "",
  },
  firebase: {
    project_id: process.env.FIREBASE_PROJECT_ID || "",
    private_key: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    client_email: process.env.FIREBASE_CLIENT_EMAIL || "",
  },
};

// Exportamos el objeto para usarlo en otras partes del proyecto
export default config;
