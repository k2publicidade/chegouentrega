import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { apartmentSchema } from '@/lib/validators';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';
import { createClient } from '@supabase/supabase-js';
import { canCreateApartment } from '@/lib/subscription-limits';
import { trackApartmentCreated } from '@/services/usage-tracking-service';
import { randomInt } from 'crypto';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Admin client for user management (optional - only if service role key is provided)
const supabaseAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )
  : null;

export async function GET(request: NextRequest) {
  try {
    // Get admin context from authenticated user
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(context.condominiumId);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const activeParam = searchParams.get('active');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100); // Max 100
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (activeParam !== null) {
      where.active = activeParam === 'true';
    }

    if (search) {
      where.OR = [
        { number: { contains: search, mode: 'insensitive' } },
        { block: { contains: search, mode: 'insensitive' } },
        { residentName: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Execute count and findMany in parallel for better performance
    const [total, apartments] = await Promise.all([
      db.apartment.count({ where }),
      db.apartment.findMany({
        where,
        include: {
          _count: {
            select: { deliveries: true },
          },
        },
        orderBy: [{ block: 'asc' }, { number: 'asc' }],
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: apartments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + apartments.length < total,
      },
    });
  } catch (error) {
    console.error('Apartments GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch apartments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get admin context from authenticated user
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validated = apartmentSchema.parse(body);

    // Check subscription limits
    const limitCheck = await canCreateApartment(context.condominiumId);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: limitCheck.message || 'Limite de apartamentos atingido',
          code: 'LIMIT_REACHED',
          limitInfo: {
            current: limitCheck.current,
            limit: limitCheck.limit,
            status: limitCheck.status,
          },
        },
        { status: 402 } // 402 Payment Required
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(context.condominiumId);

    // Check uniqueness (number + block within condominium)
    const existing = await db.apartment.findFirst({
      where: {
        number: validated.number,
        block: validated.block || null,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: 'Apartamento já existe com este número e bloco',
        },
        { status: 400 }
      );
    }

    // Generate cryptographically secure Access Code
    const accessCode = randomInt(100000, 999999).toString();

    let authUserId: string | null = null;

    // Create Supabase User if email is provided and Supabase admin is configured
    if (validated.residentEmail && supabaseAdmin) {
      try {
        // Check if a resident with this email already exists in our database
        const existingResident = await prisma.resident.findFirst({
          where: {
            apartment: {
              residentEmail: validated.residentEmail,
            },
          },
          select: { authUserId: true },
        });

        if (existingResident?.authUserId) {
          // User already exists, reuse their auth ID
          authUserId = existingResident.authUserId;
        } else {
          // Try to create new user
          const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email: validated.residentEmail,
            password: accessCode,
            email_confirm: true,
            user_metadata: {
              name: validated.residentName,
              phone: validated.residentPhone,
              role: 'RESIDENT'
            }
          });

          if (createError) {
            // If user already exists in Supabase but not in our DB, get their ID
            if (createError.message?.includes('already been registered') ||
                createError.message?.includes('already exists')) {
              // User exists in Supabase but not linked - we can't easily get their ID
              // So we'll just skip linking for now
              console.warn('User exists in Supabase but not linked to any apartment');
            } else {
              console.error('Error creating auth user:', createError.message);
            }
          } else if (newUser.user) {
            authUserId = newUser.user.id;
          }
        }
      } catch (error) {
        console.error('Supabase admin error:', error);
        // Continue without auth user creation
      }
    }

    // Create apartment (condominiumId auto-added by tenant client)
    const apartment = await db.apartment.create({
      data: {
        condominiumId: context.condominiumId,
        number: validated.number,
        block: validated.block ?? null,
        residentName: validated.residentName ?? null,
        residentEmail: validated.residentEmail ?? null,
        residentPhone: validated.residentPhone ?? null,
        accessCode: accessCode,
        // Address fields for Smart Scan
        street: validated.street ?? null,
        streetNumber: validated.streetNumber ?? null,
        neighborhood: validated.neighborhood ?? null,
        cep: validated.cep ?? null,
        complement: validated.complement ?? null,
      },
    });

    // Create Resident record if we have an auth user
    if (authUserId) {
      try {
        await db.resident.create({
          data: {
            apartmentId: apartment.id,
            authUserId: authUserId,
            name: validated.residentName || 'Morador',
            phone: validated.residentPhone,
            active: true
          }
        });
      } catch (error) {
        console.error('Error creating resident record:', error);
        // Continue - apartment was created successfully
      }
    }

    // Send access code email if resident email is provided
    if (validated.residentEmail) {
      try {
        // Get condominium name
        const condominium = await prisma.condominium.findUnique({
          where: { id: context.condominiumId },
          select: { name: true }
        });

        // Dynamic import to prevent build-time email module analysis
        const { sendAccessCodeEmail } = await import('@/lib/email');
        await sendAccessCodeEmail({
          to: validated.residentEmail,
          residentName: validated.residentName || 'Morador',
          apartmentNumber: validated.number,
          apartmentBlock: validated.block,
          accessCode: accessCode,
          condominiumName: condominium?.name || 'Condomínio'
        });
        console.log('Access code email sent to:', validated.residentEmail);
      } catch (emailError) {
        console.error('Error sending access code email:', emailError);
        // Don't fail the apartment creation if email fails
      }
    }

    // Track apartment creation for usage statistics
    await trackApartmentCreated(context.condominiumId);

    return NextResponse.json(
      {
        success: true,
        data: apartment,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Apartments POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create apartment' },
      { status: 500 }
    );
  }
}
