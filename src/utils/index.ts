import config from "../config/config.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { DateTime } from "luxon";
import { ISuperAdmin } from "../interfaces/index.js";
// Function to create the hash of the password
export const createHash = async (password: string): Promise<string> => {
  // Generate a salt with 10 rounds
  const salt = await bcrypt.genSalt(10);
  // Hash the password using the salt and return the hashed password
  return await bcrypt.hash(password, salt);
};

// Asynchronous function to validate the password
export const isValidPassword = async (
  user: { password: string },
  password: string
): Promise<boolean> => {
  // Compare the provided password with the stored hashed password
  return await bcrypt.compare(password, user.password);
};

// Function to generate a JWT tokenexport const generateJWTToken = (payload: Record<string, any>): string => {
export const generateJWTToken = (payload: Record<string, any>): string => {
  if (!payload || Object.keys(payload).length === 0) {
    throw new Error(
      "At least one key-value pair is required to generate a JWT token"
    );
  }

  // Generate the token using the provided payload
  const token = jwt.sign(payload, config.jwt.secret_key);

  return token;
};

export function convertAdTimesToUTC(dateStr: string, timeStr: string): Date {
  const combined = `${dateStr} ${timeStr}`;
  const dt = DateTime.fromFormat(combined, "yyyy-MM-dd HH:mm", {
    zone: "Europe/Rome",
  });

  if (!dt.isValid) {
    throw new Error("Invalid date or time");
  }

  return dt.toUTC().toJSDate();
}

export const convertToItalyTime = (dateString: string): string => {
  // Normalizar fecha para asegurarse de que MM y dd tengan dos dígitos
  const parts = dateString.split(" ");
  if (parts.length !== 2) {
    console.error("❌ Error: Formato incorrecto.");
    return "Error at convert time";
  }

  let [datePart, timePart] = parts;
  let [year, month, day] = datePart
    .split("-")
    .map((part) => part.padStart(2, "0"));

  const normalizedDateString = `${year}-${month}-${day} ${timePart}`;
  const dateTime = DateTime.fromFormat(
    normalizedDateString,
    "yyyy-MM-dd HH:mm"
  );

  if (!dateTime.isValid) {
    console.error("❌ Error: Fecha inválida. Verifica el formato.");
    console.error("🔍 Luxon error reason:", dateTime.invalidExplanation);
    return "Error at convert time";
  }

  return dateTime.toFormat("yyyy-MM-dd HH:mm");
};

export const superAdminUser: ISuperAdmin = {
  firstName: "Andrea",
  lastName: "Mareghetti",
  role: "superadmin",
};

export function shouldUseRedis({
  page,
  search,
  limit,
  defaultLimit = 10,
  bypass = false,
}: {
  page: number;
  search: string;
  limit: number;
  defaultLimit?: number;
  bypass?: boolean;
}): boolean {
  return !bypass && page === 1 && !search.trim() && limit === defaultLimit;
}
