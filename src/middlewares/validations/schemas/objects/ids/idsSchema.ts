import { z } from "zod";
import { idField } from "../../fields/Ids/idsFields.js";

export const idSchema = z.object({
  id: idField,
});
