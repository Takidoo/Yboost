import { z } from "zod";

const LikeSchema = z.object({
    recipeId: z.string().uuid(),
});

type LikeType = z.infer<typeof LikeSchema>;

export { LikeSchema, LikeType };
