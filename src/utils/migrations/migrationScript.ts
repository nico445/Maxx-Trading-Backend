import "reflect-metadata"; // Asegúrate de importar este archivo
import dotenv from "dotenv";
import { AppDataSource } from "../../config/database.js";

dotenv.config();

async function runMigrations() {
  try {
    console.log("Running migrations...");
    await AppDataSource.initialize();
    await AppDataSource.runMigrations(); // Ejecuta las migraciones aquí
    console.log("Migrations completed successfully");
  } catch (error) {
    console.error("Error running migrations:", error);
  }
}

runMigrations();
