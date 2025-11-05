import {
  firstName,
  lastName,
} from "./../middlewares/validations/schemas/fields/user/userFields";
import { role } from "./../middlewares/validations/schemas/user/UserSchema";
import { Request } from "express";
import { Multer } from "multer";
import { Server } from "socket.io";
import { Role } from "./users/RoleTypes";

// Extending the global Express namespace to add custom properties to the `Request` object.
declare global {
  namespace Express {
    // Extending the Request interface to include additional properties.

    // Adds a `Server` instance for socket connections to the `Request` object.
    export interface Request {
      io: Server; // For handling socket connections (e.g., for real-time communication)

      // Adds a `file` property for handling file uploads with Multer (middleware for file handling in Express).
      file?: Express.Multer.File; // For files uploaded using Multer middleware

      // Adds a `user` property to store authenticated user data, making it available on the `Request` object.
      user?: {
        id: string; // User's unique identifier (ID)
        email: string; // User's email address
        firstName?: string; // User's first name
        lastName?: string; // User's last name
        role?: Role; // User's role in the system
        external?: boolean;
        source?: string; // Source of the user (e.g., "local", "google", etc.)
        channels?: number[]; // Array of channel IDs associated with the user
      };

      superAdmin?: {
        email: string;
        role: string;
        source: string;
      };

      admin?: {
        email: string;
        role: string;
        firstName: string;
        lastName: string;
        source: string;
      };

      publisher?: {
        email: string;
        role: string;
        firstName: string;
        lastName: string;
        source: string;
      };
    }
  }
}
