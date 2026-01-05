import { NextRequest, NextResponse } from 'next/server';
import { getMasterApiContext } from '@/lib/master-auth';
import { prisma } from '@/lib/prisma';
import type {
  CondominiumSearchResult,
  PlanSearchResult,
  InvoiceSearchResult,
  UserSearchResult,
  AuditSearchResult,
  MasterSearchType,
} from '@/types/search';

// GET /master/api/search - Global search for master panel
export async function GET(request: NextRequest) {
  const startTime = performance.now();

  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const type = (searchParams.get('type') || 'all') as MasterSearchType;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);

    if (query.length < 2) {
      return NextResponse.json({
        success: true,
        query,
        type,
        results: {
          condominiums: [],
          plans: [],
          invoices: [],
          users: [],
          audit: [],
        },
        total: 0,
        executionTime: 0,
      });
    }

    const searchTerm = `%${query}%`;
    const results: {
      condominiums: CondominiumSearchResult[];
      plans: PlanSearchResult[];
      invoices: InvoiceSearchResult[];
      users: UserSearchResult[];
      audit: AuditSearchResult[];
    } = {
      condominiums: [],
      plans: [],
      invoices: [],
      users: [],
      audit: [],
    };

    // Search condominiums
    if (type === 'all' || type === 'condominiums') {
      const condominiums = await prisma.condominium.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { address: { contains: query, mode: 'insensitive' } },
            { adminEmail: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { name: 'asc' },
      });

      results.condominiums = condominiums.map((c) => ({
        id: c.id,
        name: c.name,
        address: c.address,
        adminEmail: c.adminEmail,
        active: c.active,
        _type: 'condominium' as const,
      }));
    }

    // Search plans
    if (type === 'all' || type === 'plans') {
      const plans = await prisma.subscriptionPlan.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { displayOrder: 'asc' },
      });

      results.plans = plans.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        monthlyPrice: p.monthlyPrice,
        annualPrice: p.annualPrice,
        isActive: p.isActive,
        _type: 'plan' as const,
      }));
    }

    // Search invoices
    if (type === 'all' || type === 'invoices') {
      const invoices = await prisma.invoice.findMany({
        where: {
          OR: [
            { invoiceNumber: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          subscription: {
            include: {
              condominium: {
                select: { name: true },
              },
            },
          },
        },
        take: limit,
        orderBy: { issuedAt: 'desc' },
      });

      results.invoices = invoices.map((i) => ({
        id: i.id,
        invoiceNumber: i.invoiceNumber,
        status: i.status,
        amount: i.amount,
        totalAmount: i.totalAmount,
        issuedAt: i.issuedAt,
        condominiumName: i.subscription.condominium.name,
        _type: 'invoice' as const,
      }));
    }

    // Search master admins
    if (type === 'all' || type === 'users') {
      const users = await prisma.masterAdmin.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { name: 'asc' },
      });

      results.users = users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        active: u.active,
        _type: 'user' as const,
      }));
    }

    // Search audit logs
    if (type === 'all' || type === 'audit') {
      const audit = await prisma.auditLog.findMany({
        where: {
          OR: [
            { action: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { entityType: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          masterAdmin: {
            select: { name: true },
          },
        },
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      results.audit = audit.map((a) => ({
        id: a.id,
        action: a.action,
        description: a.description,
        entityType: a.entityType,
        entityId: a.entityId,
        createdAt: a.createdAt,
        adminName: a.masterAdmin?.name,
        _type: 'audit' as const,
      }));
    }

    const total =
      results.condominiums.length +
      results.plans.length +
      results.invoices.length +
      results.users.length +
      results.audit.length;

    const executionTime = Math.round(performance.now() - startTime);

    return NextResponse.json({
      success: true,
      query,
      type,
      results,
      total,
      executionTime,
    });
  } catch (error) {
    console.error('Master search error:', error);
    return NextResponse.json(
      { success: false, error: 'Search failed' },
      { status: 500 }
    );
  }
}
