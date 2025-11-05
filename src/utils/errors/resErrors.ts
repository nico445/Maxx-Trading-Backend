import { Response } from "express";
// Function to send error responses
export const resErrors = (
  res: Response, // Response object
  statusCode: number, // Status code for the response
  message: any // Message to send in the response
): void => {
  // Send the response with the status code and message
  res.status(statusCode).json({
    error: true, // Indicate that an error occurred
    // Check if the message is an object with a `message` property
    message:
      typeof message === "object" && message.message // If so, use the `message` property
        ? message.message // Use the `message` property
        : message, // Otherwise, use the message directly
  });
};
