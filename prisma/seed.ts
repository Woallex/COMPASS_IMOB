import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.DEFAULT_BROKER_EMAIL;
  const name = process.env.DEFAULT_BROKER_NAME;
  const password = process.env.DEFAULT_BROKER_PASSWORD;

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
        role: 'BROKER',
        isActive: true,
      },
    });
    console.log('Default admin created');
  } else {
    console.log('Default admin already exists');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
