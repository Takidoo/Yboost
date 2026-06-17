import { z } from "zod";

// Changement de rôle d'un utilisateur (promotion / rétrogradation).
const UpdateRoleSchema = z.object({
    role: z.enum(["ADMIN", "USER"]),
});

// Identifiant utilisateur / recette = uuid (string).
const UuidParamSchema = z.object({
    id: z.string().min(1),
});

// Identifiant commentaire = entier auto-incrémenté.
const NumericIdParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

type UpdateRoleType = z.infer<typeof UpdateRoleSchema>;

export { UpdateRoleSchema, UpdateRoleType, UuidParamSchema, NumericIdParamSchema };
