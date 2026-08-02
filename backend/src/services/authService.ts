import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';

const INVALID_CREDENTIALS = "Invalid email or password";

export async function signupUser(email: string, password: string, username: string) {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw { status: 409, message: "Email already in use" };
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  let newUser;
  try {
    newUser = await prisma.user.create({
      data: { email, username, passwordHash },
    });
  } catch (err: any) {
    // race condition : deux signups simultanés passent le findUnique
    // avant qu'aucun n'ait fini son insert -> la contrainte @unique
    // en DB rejette le deuxième avec le code Prisma P2002
    if (err.code === 'P2002') {
      throw { status: 409, message: "Email already in use" };
    }
    throw err;
  }

  const token = generateToken(newUser.id);

  return { token, user: { email: newUser.email, username: newUser.username } };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw { status: 401, message: INVALID_CREDENTIALS };
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw { status: 401, message: INVALID_CREDENTIALS };
  }

  const token = generateToken(user.id);

  return { token, user: { email: user.email, username: user.username } };
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, process.env.SECRET_KEY as string, { expiresIn: '1h' });
}