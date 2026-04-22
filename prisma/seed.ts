import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Elite Partners CRM database...');

  // Create a SUPER_ADMIN user (no tenant - can see everything)
  const superAdminPassword = await hash('super@superadmin', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@admin.com' },
    update: {},
    create: {
      email: 'superadmin@admin.com',
      name: 'Super Admin',
      password: superAdminPassword,
      role: 'SUPER_ADMIN',
      status: 'Active',
      tenantId: null, // No tenant for super admin
    },
  });

  console.log('✅ Created SUPER_ADMIN user:', superAdmin.email, '(password: super@superadmin)');

  // Create Elite Partners tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'elite-partners' },
    update: {},
    create: {
      name: 'Elite Partners',
      slug: 'elite-partners',
      plan: 'enterprise',
      maxUsers: 50,
      active: true,
    },
  });

  console.log('✅ Created tenant:', tenant.name);

  // Create Elite Admin user
  const eliteAdminPassword = await hash('adelite@1', 10);
  const eliteAdmin = await prisma.user.upsert({
    where: { email: 'admin@elite.com' },
    update: {},
    create: {
      email: 'admin@elite.com',
      name: 'Elite Admin',
      password: eliteAdminPassword,
      role: 'ADMIN',
      status: 'Active',
      tenantId: tenant.id,
    },
  });

  console.log('✅ Created ADMIN user:', eliteAdmin.email, '(password: adelite@1)');

  // Create Gaser Manager
  const gaserPassword = await hash('Gaser@elite1', 10);
  const gaser = await prisma.user.upsert({
    where: { email: 'gasergamal93@gmail.com' },
    update: {},
    create: {
      email: 'gasergamal93@gmail.com',
      name: 'Gaser',
      password: gaserPassword,
      role: 'MANAGER',
      status: 'Active',
      tenantId: tenant.id,
    },
  });

  console.log('✅ Created MANAGER user:', gaser.email, '(password: Gaser@elite1)');

  // Create Shahd Manager
  const shahdPassword = await hash('shahdhany@elite1', 10);
  const shahd = await prisma.user.upsert({
    where: { email: 'Shahdhanyyy456@gmail.com' },
    update: {},
    create: {
      email: 'Shahdhanyyy456@gmail.com',
      name: 'Shahd',
      password: shahdPassword,
      role: 'MANAGER',
      status: 'Active',
      tenantId: tenant.id,
    },
  });

  console.log('✅ Created MANAGER user:', shahd.email, '(password: shahdhany@elite1)');

  console.log('\n🎉 Seeding completed!');
  console.log('\n📋 Elite Partners CRM - Test Accounts:');
  console.log('┌─────────────────────────────────────────────────────────────────────────┐');
  console.log('│ SUPER ADMIN (Full system access)                                       │');
  console.log('│ - superadmin@admin.com / super@superadmin                              │');
  console.log('├─────────────────────────────────────────────────────────────────────────┤');
  console.log('│ Elite Partners                                                          │');
  console.log('│ - admin@elite.com / adelite@1 (Admin)                                   │');
  console.log('│ - gasergamal93@gmail.com / Gaser@elite1 (Manager)                       │');
  console.log('│ - Shahdhanyyy456@gmail.com / shahdhany@elite1 (Manager)                 │');
  console.log('└─────────────────────────────────────────────────────────────────────────┘');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
