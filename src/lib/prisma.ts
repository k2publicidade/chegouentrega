import { PrismaClient } from '@prisma/client';

// Prevent multiple instances of Prisma Client in development
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prismaClientSingleton = () => {
  // Fix for "prepared statement already exists" with Supabase Transaction Pooler
  let url = process.env.DATABASE_URL;
  if (url && !url.includes('pgbouncer=true')) {
    url += url.includes('?') ? '&pgbouncer=true' : '?pgbouncer=true';
    url += '&statement_cache_size=0';
  }

  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url,
      },
    },
  });
};

export const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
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
        async count({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findUnique({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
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
        async count({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findMany({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
        },
        async findUnique({ args, query }) {
          args.where = { ...args.where, condominiumId };
          return query(args);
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
