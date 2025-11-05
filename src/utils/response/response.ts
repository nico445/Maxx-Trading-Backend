import { Response } from "express";

// This function sends a successful response with a specified status code and data.
export const response = (
  res: Response, // The response object from Express, used to send the response
  statusCode: number, // The HTTP status code to indicate success (e.g., 200, 201, etc.)
  data: any // The data to be included in the response (can be an object, array, string, etc.)
): void => {
  // Set the response status code and send a JSON object with the success details
  res.status(statusCode).json({
    error: false, // Indicates that there is no error (success)
    data, // The data being returned as part of the response
  });
};
