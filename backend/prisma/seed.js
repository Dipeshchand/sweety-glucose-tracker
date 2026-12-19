
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  const email = "demo@sweety.com";
  const password = "Demo@12345";

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "Demo User",
      password: hashedPassword
    },
    create: {
      name: "Demo User",
      email,
      password: hashedPassword
    }
  });

  // Replace only this demo user's existing sample readings.
  await prisma.reading.deleteMany({
    where: { userId: user.id }
  });

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  const twoDaysAgo = new Date(today);
  twoDaysAgo.setUTCDate(twoDaysAgo.getUTCDate() - 2);

  const threeDaysAgo = new Date(today);
  threeDaysAgo.setUTCDate(threeDaysAgo.getUTCDate() - 3);

  await prisma.reading.createMany({
    data: [
      {
        userId: user.id,
        readingDate: threeDaysAgo,
        timeSlot: "MORNING",
        value: 110
      },
      {
        userId: user.id,
        readingDate: twoDaysAgo,
        timeSlot: "AFTER_BREAKFAST",
        value: 145
      },
      {
        userId: user.id,
        readingDate: yesterday,
        timeSlot: "AFTER_LUNCH",
        value: 130
      },
      {
        userId: user.id,
        readingDate: today,
        timeSlot: "AFTER_DINNER",
        value: 160
      }
    ]
  });

  console.log("Demo data created successfully!");
  console.log("Email:", email);
  console.log("Password:", password);
}

main()
  .catch((error) => {
    console.error("Error creating demo data:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
