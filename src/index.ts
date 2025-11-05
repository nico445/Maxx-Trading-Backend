import "reflect-metadata";
import { NextFunction, Request, Response } from "express";
import { createApp } from "./app/app.js"; // Import the `createApp` function from the `app` module
import { resErrors } from "./utils/errors/resErrors.js";
import config from "./config/config.js";
import { AppDataSource } from "./config/database.js";
import { firebaseAdminInit } from "./config/firebase.js";

const PORT = config.port.port; // Use the default port from the config if no port is set in .env

// Initialize Firebase Admin SDK
firebaseAdminInit();

// Initialize the database connection
AppDataSource.initialize()
  .then(async () => {
    console.log("Data Source initialized");
    // Ejecuta el Garbage Collector cada 60 segundos
    setInterval(() => {
      if (global.gc) {
        console.log("Ejecutando Garbage Collector...");
        global.gc();
      } else {
        console.warn(
          "El Garbage Collector no está habilitado. Usa --expose-gc."
        );
      }
    }, 60000); // Ejecuta cada 60 segundos
    //await AppDataSource.runMigrations();
    const { app, server } = createApp();

    // Error handling middleware
    app.use(
      (err: any, req: Request, res: Response, next: NextFunction): void => {
        const statusCode = err.statusCode || 500;
        resErrors(res, statusCode, { message: err.message });
      }
    );

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error during Data Source initialization:", err);
  });
