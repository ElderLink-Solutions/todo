const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const types = ["Task - General"];
  const categories = ["General", "Work", "Home", "Kids"];
  const priorities = ["High", "Medium", "Low"];
  const permissions = ["READ", "WRITE"];
  const statues = ["Active", "Completed", "Pending"];

  for (const name of types) {
    await prisma.todoTypeLookup.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of categories) {
    await prisma.todoCategoryLookup.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of priorities) {
    await prisma.todoPriorityLookup.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of permissions) {
    await prisma.todoPermissionLookup.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  for (const name of statues) {
    await prisma.todoStatus.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("Seeded todo lookup tables and TodoStatus.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
