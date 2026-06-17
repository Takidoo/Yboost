import { z } from "zod";

const CreateCommentSchema = z.object({
    recipeId: z.string().uuid(),
    content: z.string().min(1).max(2000),
});

const DeleteCommentSchema = z.object({
    commentId: z.coerce.number().int().positive(),
});

type CreateCommentType = z.infer<typeof CreateCommentSchema>;
type DeleteCommentType = z.infer<typeof DeleteCommentSchema>;

export { CreateCommentSchema, CreateCommentType, DeleteCommentSchema, DeleteCommentType };
