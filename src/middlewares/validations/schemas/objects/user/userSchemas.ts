import { z } from "zod";
import * as fields from "../../fields/user/userFields.js";

// Define the registration schema for creating a new session
// Ensures that either an email or phone number is provided, along with a valid password.
export const sessionSchema = z.object({
  email: fields.emailSchema.optional(), // Validates email format
  password: fields.passwordSchema.optional(), // Ensures password meets requirements
});

// Schema to validate the data for updating a user
// Covers personal details, contact information, and account-specific fields.
export const updateUserSchema = z
  .object({
    firstName: fields.firstName, // Validates the user's first name
    lastName: fields.lastName, // Validates the user's last name
    email: fields.emailSchema, // Validates email format
    password: fields.passwordSchema,
    role: fields.role, // Specifies the user's role
  })
  .partial();

export const createUserSchema = z.object({
  firstName: fields.firstName, // Validates the user's first name
  lastName: fields.lastName, // Validates the user's last name
  email: fields.emailSchema, // Validates email format
  password: fields.passwordSchema, // Ensures password meets requirements
  role: fields.role,
});
