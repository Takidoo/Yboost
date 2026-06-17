import { Prisma } from "../../generated/prisma/client";
import {prisma} from "../lib/prisma";
import { AppError } from "../utils/appError";
import { GetAllUsersType, GetUserByIdType, UpdateNameType} from "../validators/user.validator";


const me = async (userId: string) => {
    try {
        const user = await prisma.user.findUniqueOrThrow({
            where: { id: userId },
            select: {
                id: false,
                name: true,
                email: true,
                role: true,
            },
        });
        return user;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("User not found", 404);
        }
        throw new AppError("Failed to get user", 500);
    }
}

const updateName = async (userId: string, data: UpdateNameType) => {
    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: { name: data.name },
        });
        return user.name;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("User not found", 404);
        }
        throw new AppError("Failed to update user", 500);
    }
}

const getAllUsers = async (data: GetAllUsersType) => {
    try {
        const users = await prisma.user.findMany({
            skip: data.offset,
            take: data.limit,
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            },
        });
        return users;
    } catch (error) {
        throw new AppError("Failed to get all users", 500);
    }
}

const getUserById = async (data: GetUserByIdType) => {
    try {
        // Profil public : pas d'email (évite la collecte d'adresses par tout
        // utilisateur connecté). La liste admin complète reste dans getAllUsers.
        const user = await prisma.user.findUniqueOrThrow({
            where: { id: data.userId },
            select: {
                id: true,
                name: true,
                role: true
            },
        });
        return user;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("User not found", 404);
        }
        throw new AppError("Failed to get user", 500);
    }
}

export { me, updateName, getAllUsers, getUserById };