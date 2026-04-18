
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const [,, email, role] = process.argv;

  if (!email || !role) {
    console.error('Please provide an email and a role.');
    process.exit(1);
  }

  try {
    const user = await prisma.userbase.update({
      where: { email },
      data: { role },
    });
    console.log(`User ${user.email} role updated to ${user.role}`);
  } catch (error) {
    console.error('Error updating user role:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
