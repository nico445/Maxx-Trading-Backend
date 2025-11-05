import { NotFoundError } from "../errors/errors.js";

// Error messages for different types of identifiers
const errorMessages: Record<string, string> = {
  email: `The email "{identifier}" is not registered.`, // Error message for email
  username: `The username "{identifier}" does not exist.`, // Error message for username
  phone: `The phone number "{identifier}" is not associated with any account.`, // Error message for phone number
  id: `No record found with the provided ID "{identifier}".`, // Error message for ID
  default: `The provided {type} "{identifier}" does not exist or is invalid.`, // Default error message
};

// Function to verify the existence of a user based on the provided identifier
export async function verifyOptions(
  identifier: string,
  type: string,
  service: any
) {
  // Function to verify the existence of a user based on the provided identifier
  const verify = await service.getBy({ [type]: identifier });
  // Check if the user exists in the database
  if (!verify) {
    // Generate an error message based on the identifier type
    const template = errorMessages[type] || errorMessages.default;
    // Replace the placeholder with the actual identifier
    const errorMessage = template
      .replace("{type}", type)
      .replace("{identifier}", identifier);
    // Generate an error message based on the identifier type
    throw new NotFoundError(errorMessage);
  }
  // Return the data if exists
  return verify;
}
