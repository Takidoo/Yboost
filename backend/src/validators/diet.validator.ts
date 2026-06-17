import { z } from "zod";

const DietSchema = z.object({
    name: z.string().min(1).max(60),
});

// Validation de l'identifiant de régime (param de route).
const DietIdSchema = z.object({
    id: z.coerce.number().int().positive(),
});

type DietType = z.infer<typeof DietSchema>;

export { DietSchema, DietType, DietIdSchema };