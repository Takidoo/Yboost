import { z } from "zod";

const registerSchema = z.object({
    name: z.string().min(3).max(60),
    email: z.string().email().max(120),
    // max(128) : évite le déni de service CPU sur bcrypt avec des mots de passe géants.
    password: z.string().min(8).max(128),
});

const loginSchema = z.object({
    email: z.string().email().max(120),
    password: z.string().min(8).max(128),
});

type RegisterType = z.infer<typeof registerSchema>;
type LoginType = z.infer<typeof loginSchema>;

export { registerSchema, loginSchema, RegisterType, LoginType };