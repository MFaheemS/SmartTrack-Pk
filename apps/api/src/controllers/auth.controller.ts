import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET ?? "change-me-in-production";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password, name, phone } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already in use" });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hash, name, phone },
    select: { id: true, email: true, name: true },
  });

  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "7d" });
  return res.status(201).json({ token, user });
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "7d" });
  return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: (req as any).userId },
    select: { id: true, email: true, name: true, phone: true },
  });
  return res.json(user);
}

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  password: z.string().min(8).optional(),
});

export async function updateProfile(req: Request, res: Response) {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { name, phone, password } = parsed.data;
  const data: Record<string, string> = {};
  if (name) data.name = name;
  if (phone) data.phone = phone;
  if (password) data.password = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id: (req as any).userId },
    data,
    select: { id: true, email: true, name: true, phone: true },
  });

  return res.json(user);
}

// Simple token-based password reset (no email service required for Week 1)
export async function requestPasswordReset(req: Request, res: Response) {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal whether email exists
    return res.json({ message: "If that email exists, a reset token has been sent." });
  }

  const resetToken = jwt.sign({ sub: user.id, purpose: "reset" }, JWT_SECRET, { expiresIn: "1h" });

  // In production: send via email/SMS. For now, return token directly in dev.
  const response: Record<string, string> = { message: "Reset token generated." };
  if (process.env.NODE_ENV === "development") response.resetToken = resetToken;

  return res.json(response);
}

export async function resetPassword(req: Request, res: Response) {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: "token and newPassword (min 8 chars) required" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; purpose: string };
    if (payload.purpose !== "reset") return res.status(400).json({ error: "Invalid token" });

    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: payload.sub }, data: { password: hash } });
    return res.json({ message: "Password updated successfully." });
  } catch {
    return res.status(400).json({ error: "Invalid or expired token" });
  }
}
