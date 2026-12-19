
const { PrismaClient } = require("@prisma/client");

// Create one Prisma Client instance for the application
const prisma = new PrismaClient();

module.exports = prisma;
