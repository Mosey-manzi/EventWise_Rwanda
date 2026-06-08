import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  "Venues",
  "MCs",
  "Catering",
  "Sound",
  "Decoration",
  "Lighting",
  "Photography",
  "Car Rental",
];

async function main() {
  console.log("Seeding vendor categories...");
  for (const name of categories) {
    await prisma.vendorCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
