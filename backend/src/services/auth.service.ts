import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt";
import { Prisma } from "../../generated/prisma/client";
import { LoginType, RegisterType } from "../validators/auth.validator";
import { AppError } from "../utils/appError";

const register = async (data: RegisterType) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  try {
    const user = await prisma.user.create({
      data: { name: data.name, email: data.email, password: hashedPassword },
    });
    return { token: generateToken(user.id, user.role) };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("Email already in use", 409);
    }
    throw new AppError("Failed to register user", 500);
  }
};

const login = async (data: LoginType) => {
    const user = await prisma.user.findUnique({
        where: { email: data.email },
    });
    if (!user) {
        throw new AppError("Invalid credentials", 401);
    }
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
        throw new AppError("Invalid credentials", 401);
    }
    return { token: generateToken(user.id, user.role) };
};

export { register, login };