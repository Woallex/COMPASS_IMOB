import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.DEFAULT_BROKER_EMAIL;
  const name = process.env.DEFAULT_BROKER_NAME;
  const password = process.env.DEFAULT_BROKER_PASSWORD;

  if (!email || !name || !password) {
    console.error('Error: DEFAULT_BROKER_EMAIL, DEFAULT_BROKER_NAME, and DEFAULT_BROKER_PASSWORD environment variables must be defined.');
    process.exit(1);
  }

  const existingBroker = await prisma.user.findUnique({
    where: { email },
  });

  if (!existingBroker) {
    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: UserRole.BROKER, 
        status: UserStatus.ACTIVE,
      },
    });
    console.log('Default broker created successfully.');
  } else {
    console.log('Default broker already exists.');
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });