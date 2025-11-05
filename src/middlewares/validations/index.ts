import { ClientError } from "../../utils/errors/errors.js";
import { z } from "zod";

// Función mejorada para validar datos con Zod y generar mensajes claros
export const validateDataSchemas = (data: any, schema: any) => {
  try {
    schema.parse(data);
  } catch (e) {
    if (e instanceof z.ZodError) {
      // Construir mensajes de error detallados
      const formattedErrors = e.errors.map((issue) => ({
        field: issue.path.join("."), // Muestra el campo que falló
        error: issue.message, // Mensaje de error
      }));

      console.error("Validation Errors:", formattedErrors);

      // Devolver el primer error con formato claro o todos los errores
      throw new ClientError(
        `Validation failed: ${formattedErrors
          .map((err) => `Field "${err.field}" - ${err.error}`)
          .join(", ")}`
      );
    }

    // Lanza el error si no es de tipo ZodError
    throw new ClientError("An unexpected error occurred during validation");
  }
};
