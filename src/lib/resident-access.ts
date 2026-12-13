import { randomInt } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

// Access codes are the only resident identifier. Serialize allocation across
// instances and check all buildings, including inactive units, before writing.
export function withResidentCode<T>(save: (tx: Prisma.TransactionClient, code: string) => Promise<T>) {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(60621213)`;
    for (let attempt = 0; attempt < 12; attempt++) {
      const code = randomInt(100000, 1000000).toString();
      const existing = await tx.apartment.findFirst({ where: { accessCode: code }, select: { id: true } });
      if (!existing) return save(tx, code);
    }
    throw new Error('Não foi possível reservar um código de acesso.');
  });
}
