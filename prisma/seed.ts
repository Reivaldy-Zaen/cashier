import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const admins = [
    { name: "admin", email: "admin@gmail.com", shopId: "ADN-1", password: "admin" },
    { name: "toko2", email: "toko2@gmail.com", shopId: "ADN-2", password: "toko2" },
  ];

  for (const a of admins) {
    await prisma.user.upsert({
      where: { email: a.email },
      update: {},
      create: {
        name: a.name,
        email: a.email,
        shopId: a.shopId,
        password: await bcrypt.hash(a.password, 10),
        role: Role.admin,
      },
    });
  }
  console.log("Seeded admin accounts: admin@gmail.com / admin, toko2@gmail.com / toko2");
}

main()
  .catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
