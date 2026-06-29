import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  await prisma.user.upsert({
    where: { email: "demo@smarttrack.pk" },
    update: {},
    create: {
      email: "demo@smarttrack.pk",
      password: hash,
      name: "Demo User",
      phone: "+923001234567",
    },
  });

  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
