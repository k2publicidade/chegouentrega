import { adminLogin, resolveAdminLogin } from '../admin-login';
import { prisma } from '../prisma';

jest.mock('../prisma', () => ({ prisma: { administrator: { findMany: jest.fn() } } }));

const query = prisma.administrator.findMany as jest.Mock;
const profile = { email: 'office+test@example.org', authUserId: 'test-id' };

describe('Admin login identity', () => {
  it('keeps a tagged email as-is unless provisioned', () => {
    expect(adminLogin(profile)).toEqual(profile.email);
  });

  it('does not grant a domain login based on an email tag', async () => {
    query.mockResolvedValueOnce([profile]);
    expect(await resolveAdminLogin('test@chegouentrega.com.br')).toBeNull();
  });

  it('preserves normal sign-in and filters out disabled buildings', async () => {
    query.mockResolvedValueOnce([profile]);
    expect(await resolveAdminLogin(' Office+test@example.org ')).toEqual(profile);
    expect(query).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ active: true, condominium: { active: true } }),
    }));
  });

  it('fails closed on ambiguous identities', async () => {
    query.mockResolvedValueOnce([profile, { ...profile, authUserId: 'another' }]);
    expect(await resolveAdminLogin(profile.email)).toBeNull();
  });
});
