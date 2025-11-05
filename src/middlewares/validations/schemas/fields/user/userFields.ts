import { z } from "zod";

// Reusable field schemas

// Schema to validate email addresses, allowing an optional field
export const emailSchema = z.string().email("Invalid email format"); // Ensures the email format is valid

// Schema to validate passwords with a minimum length requirement
export const passwordSchema = z
  .string({ required_error: "Password is required" }) // Ensures the field is required
  .min(8, "Password must be at least 8 characters long"); // Sets a minimum length

// Schema to validate the user's first name with a length between 1 and 50 characters
export const firstName = z.string().min(1).max(50);

// Schema to validate the user's last name with a length between 1 and 50 characters
export const lastName = z.string().min(1).max(50);

// Schema to define user roles, restricted to "User" or "Professional"
export const role = z.enum(["Admin", "Publisher"]);

