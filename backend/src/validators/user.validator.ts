import { z } from "zod";

const UpdateNameSchema = z.object({
    name: z.string().min(1).max(60),
});

const GetAllUsersSchema = z.object({
    limit: z.coerce.number().min(1).max(100).default(10),
    offset: z.coerce.number().min(0).default(0),
});

const GetUserByIdSchema = z.object({
    userId: z.string(),
});

type UpdateNameType = z.infer<typeof UpdateNameSchema>;
type GetAllUsersType = z.infer<typeof GetAllUsersSchema>;
type GetUserByIdType = z.infer<typeof GetUserByIdSchema>;

export {UpdateNameSchema, UpdateNameType, GetAllUsersSchema, GetAllUsersType, GetUserByIdSchema, GetUserByIdType };