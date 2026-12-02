import 'server-only';
import { prisma } from '@/lib/db';

export async function validateImportData(data: any, format: string) {
  const errors: string[] = [];
  return { valid: errors.length === 0, errors };
}

export async function previewImport(data: any) {
  const preview: any[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];
  return { preview, errors, warnings };
}

export async function executeImport(validatedData: any[], userId: string) {
  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const item of validatedData) {
    try {
      const { options, ...qData } = item;
      await prisma.question.create({
        data: {
          ...qData,
          status: 'PUBLISHED',
          options: options
            ? {
                create: options.map((opt: any, idx: number) => ({
                  text: opt.text,
                  isCorrect: !!opt.isCorrect,
                  order: opt.order ?? idx,
                })),
              }
            : undefined,
        },
      });
      imported++;
    } catch (err: any) {
      errors.push(err.message || 'Error importing question');
      skipped++;
    }
  }

  return { imported, skipped, errors };
}
