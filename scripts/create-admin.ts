#!/usr/bin/env node

/**
 * ExamForge - Admin Account Creation Script
 * 
 * Usage: npx ts-node scripts/create-admin.ts
 * 
 * This script creates an admin account. You can pass credentials as arguments
 * or use environment variables ADMIN_EMAIL and ADMIN_PASSWORD.
 * 
 * Example:
 *   npx ts-node scripts/create-admin.ts
 *   npx ts-node scripts/create-admin.ts --email admin@example.com --password SecurePass@123
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as readline from 'readline';

const prisma = new PrismaClient();

function question(prompt: string, hidden: boolean = false): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain an uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('Password must contain a lowercase letter');
  if (!/[0-9]/.test(password)) errors.push('Password must contain a number');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('Password must contain a special character');
  return { valid: errors.length === 0, errors };
}

async function main() {
  console.log('\n🔐 ExamForge Admin Account Creator\n');
  console.log('━'.repeat(40));

  // Parse command line arguments
  const args = process.argv.slice(2);
  let email = '';
  let password = '';
  let displayName = '';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--email' && args[i + 1]) {
      email = args[++i];
    } else if (args[i] === '--password' && args[i + 1]) {
      password = args[++i];
    } else if (args[i] === '--name' && args[i + 1]) {
      displayName = args[++i];
    }
  }

  // Fall back to environment variables
  if (!email) email = process.env.ADMIN_EMAIL || '';
  if (!password) password = process.env.ADMIN_PASSWORD || '';

  // Interactive prompts if not provided
  if (!email) {
    email = await question('Admin email: ');
  }

  if (!validateEmail(email)) {
    console.error('❌ Invalid email address');
    process.exit(1);
  }

  if (!displayName) {
    displayName = await question('Display name (default: Admin): ') || 'Admin';
  }

  if (!password) {
    password = await question('Password: ');
  }

  const { valid, errors } = validatePassword(password);
  if (!valid) {
    console.error('❌ Password validation failed:');
    errors.forEach((e) => console.error(`   - ${e}`));
    process.exit(1);
  }

  // Check if user already exists
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    if (existing.role === 'SUPER_ADMIN') {
      console.log(`\n⚠️  User ${email} already exists as SUPER_ADMIN`);
      process.exit(0);
    }

    // Upgrade existing user to SUPER_ADMIN
    await prisma.user.update({
      where: { email },
      data: { role: 'SUPER_ADMIN' },
    });
    console.log(`\n✅ User ${email} upgraded to SUPER_ADMIN`);
    process.exit(0);
  }

  // Create admin user
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      displayName,
      passwordHash,
      role: 'SUPER_ADMIN',
      isVerified: true,
      isActive: true,
    },
  });

  console.log(`\n✅ Admin account created successfully!`);
  console.log(`   Email: ${email}`);
  console.log(`   Name: ${displayName}`);
  console.log(`   Role: SUPER_ADMIN`);
  console.log(`   ID: ${user.id}`);
  console.log(`\n⚠️  Change the password immediately after first login.`);
  console.log('━'.repeat(40));

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('❌ Failed to create admin:', error.message);
  prisma.$disconnect();
  process.exit(1);
});
