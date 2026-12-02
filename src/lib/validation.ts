import { z } from 'zod';
import { QUESTION_TYPES, REPORT_REASONS, BOOKMARK_TYPES, PASSWORD_RULES } from './constants';

const passwordSchema = z.string()
  .min(PASSWORD_RULES.MIN_LENGTH, `Password must be at least ${PASSWORD_RULES.MIN_LENGTH} characters`)
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[\W_]/, 'Password must contain at least one special character');

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const baseQuestionSchema = z.object({
  content: z.string().min(1, 'Question content is required'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  marks: z.number().positive(),
  negativeMarks: z.number().nonnegative().default(0),
  explanation: z.string().optional(),
});

export const questionSchema = z.discriminatedUnion('type', [
  baseQuestionSchema.extend({
    type: z.literal(QUESTION_TYPES.SINGLE_CHOICE),
    options: z.array(z.string()).min(2),
    correctAnswer: z.string(),
  }),
  baseQuestionSchema.extend({
    type: z.literal(QUESTION_TYPES.MULTIPLE_CHOICE),
    options: z.array(z.string()).min(2),
    correctAnswers: z.array(z.string()).min(1),
  }),
  baseQuestionSchema.extend({
    type: z.literal(QUESTION_TYPES.NUMERICAL),
    correctAnswer: z.number(),
    tolerance: z.number().nonnegative().default(0),
  }),
  // Extend this for other types as needed
]);

export const mockTestSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  duration: z.number().int().positive('Duration must be in minutes'),
  isPublished: z.boolean().default(false),
  questions: z.array(z.string()).optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const searchSchema = paginationSchema.extend({
  query: z.string().optional(),
  type: z.string().optional(),
});

export const bookmarkSchema = z.object({
  type: z.enum([BOOKMARK_TYPES.QUESTION, BOOKMARK_TYPES.MOCK_TEST, BOOKMARK_TYPES.TOPIC, BOOKMARK_TYPES.STUDY_RESOURCE]),
  targetId: z.string().min(1),
});

export const reportSchema = z.object({
  questionId: z.string().uuid(),
  reason: z.enum([
    REPORT_REASONS.INCORRECT_ANSWER,
    REPORT_REASONS.TYPO,
    REPORT_REASONS.OUT_OF_SYLLABUS,
    REPORT_REASONS.INAPPROPRIATE_CONTENT,
    REPORT_REASONS.OTHER
  ]),
  description: z.string().min(10, 'Please provide more details'),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "New passwords don't match",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type MockTestInput = z.infer<typeof mockTestSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type BookmarkInput = z.infer<typeof bookmarkSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
