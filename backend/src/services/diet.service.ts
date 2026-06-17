import {prisma} from  "../lib/prisma"
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../utils/appError";
import { DietType } from "../validators/diet.validator";

const createDiet = async (data: DietType) => {
    try {
        const diet = await prisma.diet.create({
            data: {
                name: data.name,
            },
        });
        return diet;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new AppError("Diet already exists", 409);
        }
        throw new AppError("Failed to create diet", 500);
    }
}

const deleteDiet = async (id: number) => {
    try {
        const diet = await prisma.diet.delete({
            where: { id },
        });
        return diet;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Diet not found", 404);
        }
        throw new AppError("Failed to delete diet", 500);
    }
}

const getAllDiets = async () => {
    try {
        const diets = await prisma.diet.findMany();
        return diets;
    } catch {
        throw new AppError("Failed to get all diets", 500);
    }
}

export { createDiet, getAllDiets, deleteDiet };