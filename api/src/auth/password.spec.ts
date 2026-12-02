import { hashPassword, verifyPassword } from './password.js';

describe('password', () => {
  it('no guarda la contraseña en claro y la verifica', async () => {
    const stored = await hashPassword('Admin123!');

    expect(stored).not.toContain('Admin123!');
    expect(stored).toMatch(/^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
    await expect(verifyPassword('Admin123!', stored)).resolves.toBe(true);
    await expect(verifyPassword('otra', stored)).resolves.toBe(false);
  });

  it('usa una sal distinta en cada hash', async () => {
    expect(await hashPassword('Admin123!')).not.toBe(await hashPassword('Admin123!'));
  });

  it('rechaza un hash con otro formato', async () => {
    await expect(verifyPassword('Admin123!', 'Admin123!')).resolves.toBe(false);
  });
});
