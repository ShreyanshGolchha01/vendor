const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');

// Load env here so Prisma can resolve DATABASE_URL even if this module is imported early.
dotenv.config();

const prisma = new PrismaClient();

module.exports = prisma;