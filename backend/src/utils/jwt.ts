import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
// Garde au démarrage : refuse de tourner avec un secret absent ou trop faible
// (un secret devinable permettrait de forger des tokens, y compris ADMIN).
if (!secret || secret.length < 32) {
  throw new Error(
    "JWT_SECRET manquant ou trop faible (>= 32 caractères requis). " +
      "Générez-en un avec : node -e \"console.log(require('crypto').randomBytes(48).toString('base64'))\"",
  );
}

const generateToken = (userId: string, role: string) => {
  return jwt.sign({ id: userId, role: role }, secret, { expiresIn: "8h" });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, secret);
};

export { generateToken, verifyToken };