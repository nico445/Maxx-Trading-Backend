import { z } from "zod";
import { ClientError } from "../errors/errors.js";

// Validation function for Zod
export const validateSchema = (
  schemasAndData: { schema: z.ZodType<any, any, any>; data: any }[] // Array of schema/data pairs
) => {
  schemasAndData.forEach(({ schema, data }) => {
    try {
      schema.parse(data); // Zod throws an error if validation fails
    } catch (error) {
      if (error instanceof z.ZodError) {
        // If error is from Zod, throw a ClientError with the first error message
        throw new ClientError(error.errors[0].message);
      }
      // If error is not from Zod, re-throw it
      throw error;
    }
  });
};
