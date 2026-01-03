import { PrismaClient } from '@prisma/client';

// Prevent multiple instances of Prisma Client in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrismaClient = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
};

export const prisma = globalForPrismaClient.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalForPrismaClient.prisma = prisma;
}

/**
 * Create a tenant-scoped Prisma client
 * Automatically filters all queries by condominiumId
 *
 * CRITICAL for multi-tenancy security
 */
export function createTenantPrisma(condominiumId: string) {
  return prisma.$extends({
    query: {
      // Apartment queries
      apartment: {
        async findMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findUnique({ args, query }) {
          // For findUnique, we check after the query
          const result = await query(args);
          if (result && result.condominiumId !== condominiumId) {
            return null;
          }
          return result;
        },
        async create({ args, query }) {
          args.data = { ...args.data, condominiumId } as any;
          return query(args);
        },
        async createMany({ args, query }) {
          if (Array.isArray(args.data)) {
            args.data = args.data.map(d => ({ ...d, condominiumId })) as any;
          } else {
            args.data = { ...args.data, condominiumId } as any;
          }
          return query(args);
        },
        async update({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async updateMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async delete({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async deleteMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
      },

      // Delivery queries
      delivery: {
        async findMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findUnique({ args, query }) {
          const result = await query(args);
          if (result && result.condominiumId !== condominiumId) {
            return null;
          }
          return result;
        },
        async create({ args, query }) {
          args.data = { ...args.data, condominiumId } as any;
          return query(args);
        },
        async createMany({ args, query }) {
          if (Array.isArray(args.data)) {
            args.data = args.data.map(d => ({ ...d, condominiumId })) as any;
          } else {
            args.data = { ...args.data, condominiumId } as any;
          }
          return query(args);
        },
        async update({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async updateMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async delete({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async deleteMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
      },
    },
  });
}

/**
 * Helper type for tenant-scoped Prisma client
 */
export type TenantPrismaClient = ReturnType<typeof createTenantPrisma>;
