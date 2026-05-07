import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { contractSchema } from '@/lib/validations';

type RouteParams = { params: { id: string } };

// ─── GET /api/contracts/[id] ─────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contract = await prisma.contract.findUnique({ where: { id: params.id } });

  // Ensure the contract belongs to the authenticated user (no cross-account leakage)
  if (!contract || contract.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(contract);
}

// ─── PATCH /api/contracts/[id] ───────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await prisma.contract.findUnique({ where: { id: params.id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Partial validation — only validate supplied fields
  const result = contractSchema.partial().safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: result.error.flatten() },
      { status: 422 },
    );
  }

  const updated = await prisma.contract.update({
    where: { id: params.id },
    data: result.data,
  });

  return NextResponse.json(updated);
}

// ─── DELETE /api/contracts/[id] ──────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await prisma.contract.findUnique({ where: { id: params.id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await prisma.contract.delete({ where: { id: params.id } });

  return new NextResponse(null, { status: 204 });
}
