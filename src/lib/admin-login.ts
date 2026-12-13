import { createHash } from 'node:crypto';
import { prisma } from './prisma';

const domain = '@chegouentrega.com.br';
type Identity = { authUserId: string; email: string };

// Server-only bindings for the pilot. Only an explicit combination of Supabase
// user ID and login may use a branded address. A plus tag alone grants nothing.
// Keep contact addresses and account identifiers out of the public repository.
const approved = new Set([
  'b63774320224c238cc72c3d477eb620e1ef830cbb7983253b8f9a9f37062ef13',
]);

export function adminLogin(identity: Identity) {
  const contact = identity.email.toLowerCase();
  const tag = contact.match(/\+([a-z0-9.-]{3,64})@/)?.[1];
  if (!tag) return contact;
  const login = tag + domain;
  const fingerprint = createHash('sha256').update(identity.authUserId + ':' + login).digest('hex');
  return approved.has(fingerprint) ? login : contact;
}

// Resolve only on the server. Supabase still verifies the password and the
// application verifies the authenticated ID against the selected administrator.
export async function resolveAdminLogin(value: string) {
  const login = value.trim().toLowerCase();
  const tag = login.endsWith(domain) ? login.slice(0, -domain.length) : '';
  const candidates = await prisma.administrator.findMany({
    where: {
      active: true, condominium: { active: true },
      OR: [
        { email: { equals: login, mode: 'insensitive' } },
        ...(/^[a-z0-9.-]{3,64}$/.test(tag) ? [
          { email: { contains: '+' + tag + '@', mode: 'insensitive' as const } },
        ] : []),
      ],
    },
    select: { authUserId: true, email: true },
  });
  const matches = candidates.filter(candidate => adminLogin(candidate) === login);
  return matches.length === 1 ? matches[0] : null;
}
