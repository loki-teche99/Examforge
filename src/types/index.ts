// ExamForge - Shared TypeScript Types
// These types mirror the Prisma schema but are safe for use across client and server

// ============================================
// User Types
// ============================================

export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';

export interface PublicUser {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  level: number;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
  level: number;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  isVerified: boolean;
  createdAt: string;
}

export interface UserProfile extends PublicUser {
  bio: string | null;
  totalQuestions: number;
  totalTests: number;
  avgAccuracy: number;
  achievements: UserAchievementDisplay[];
}

// ============================================
// Exam Types
// ============================================

export interface ExamCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  examCount?: number;
}

export interface ExamSummary {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  logo: string | null;
  categoryId: string;
  category?: ExamCategory;
  subjectCount?: number;
  testCount?: number;
  questionCount?: number;
}

export interface ExamDetail extends ExamSummary {
  description: string | null;
  conductingAuthority: string | null;
  eligibility: string | null;
  officialWebsite: string | null;
  syllabusUrl: string | null;
  examPattern: string | null;
  subjects: SubjectSummary[];
  mockTests: MockTestSummary[];
  previousPapers: PreviousPaperSummary[];
}

// ============================================
// Subject & Topic Types
// ============================================

export interface SubjectSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  topicCount?: number;
  questionCount?: number;
}

export interface TopicSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  questionCount?: number;
  subTopicCount?: number;
}

export interface TopicDetail extends TopicSummary {
  conceptContent: string | null;
  subTopics: SubTopicSummary[];
  studyResources: StudyResourceSummary[];
  subject: SubjectSummary;
}

export interface SubTopicSummary {
  id: string;
  name: string;
  slug: string;
}

export interface StudyResourceSummary {
  id: string;
  title: string;
  type: string;
  content: string;
}

// ============================================
// Question Types
// ============================================

export type QuestionType =
  | 'SINGLE_CHOICE'
  | 'MULTIPLE_CHOICE'
  | 'NUMERICAL'
  | 'TRUE_FALSE'
  | 'ASSERTION_REASON'
  | 'MATCH_THE_FOLLOWING';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'VERY_HARD';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect?: boolean; // Only included in results/admin
  order: number;
  imageUrl: string | null;
}

export interface QuestionDisplay {
  id: string;
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
  marks: number;
  negativeMarks: number;
  options: QuestionOption[];
  imageUrl: string | null;
  timeRecommendation: number | null;
  // Only in results mode
  explanation?: string;
  correctAnswer?: string | string[];
  numericalAnswer?: number;
  numericalTolerance?: number;
  assertionText?: string;
  reasonText?: string;
  matchData?: MatchData;
  tags?: string[];
  subject?: string;
  topic?: string;
  year?: number;
  source?: string;
}

export interface MatchData {
  leftItems: string[];
  rightItems: string[];
  correctMapping: Record<number, number>;
}

// ============================================
// Mock Test Types
// ============================================

export interface MockTestSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: number;
  totalMarks: number;
  totalQuestions: number;
  isFree: boolean;
  isFeatured: boolean;
  examName?: string;
  examSlug?: string;
  attemptCount?: number;
  avgScore?: number;
}

export interface MockTestDetail extends MockTestSummary {
  instructions: string | null;
  passingMarks: number | null;
  defaultMarks: number;
  defaultNegativeMarks: number;
  attemptLimit: number | null;
  cooldownMinutes: number;
  showResult: boolean;
  showExplanation: boolean;
  showCorrectAnswer: boolean;
  sections: MockTestSection[];
  userAttemptCount?: number;
  lastAttemptAt?: string;
  canAttempt?: boolean;
}

export interface MockTestSection {
  id: string;
  name: string;
  subjectName?: string;
  questionsCount: number;
  order: number;
}

// ============================================
// Test Attempt Types
// ============================================

export type AttemptStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED' | 'TIMED_OUT';

export interface TestAttemptSummary {
  id: string;
  testId: string;
  testName: string;
  testSlug: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
  accuracy: number | null;
  rank: number | null;
  percentile: number | null;
  timeTaken: number | null;
}

export interface TestAttemptDetail extends TestAttemptSummary {
  attempted: number | null;
  correct: number | null;
  incorrect: number | null;
  unanswered: number | null;
  autoSubmitted: boolean;
  subjectBreakdown: SubjectBreakdown[] | null;
}

export interface SubjectBreakdown {
  subject: string;
  score: number;
  maxScore: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  percentage: number;
}

// Test session (during test-taking)
export interface TestSession {
  attemptId: string;
  testId: string;
  testName: string;
  duration: number; // minutes
  startedAt: string;
  endsAt: string;
  totalQuestions: number;
  sections: TestSessionSection[];
  questions: TestSessionQuestion[];
  responses: Record<string, TestResponseData>;
}

export interface TestSessionSection {
  id: string;
  name: string;
  questionIds: string[];
}

export interface TestSessionQuestion {
  id: string;
  sectionId: string;
  text: string;
  type: QuestionType;
  marks: number;
  negativeMarks: number;
  options: QuestionOption[];
  imageUrl: string | null;
  assertionText?: string;
  reasonText?: string;
  matchData?: MatchData;
}

export interface TestResponseData {
  selectedOptionIds: string[];
  numericalAnswer: number | null;
  textAnswer: string | null;
  markedForReview: boolean;
  visited: boolean;
  timeSpent: number; // seconds
}

// Question states for palette
export type QuestionState = 'not-visited' | 'visited' | 'answered' | 'marked' | 'answered-marked';

// ============================================
// Result Types
// ============================================

export interface TestResultDetail {
  attempt: TestAttemptDetail;
  questions: QuestionReviewItem[];
  recommendations: Recommendation[];
  shareUrl: string;
}

export interface QuestionReviewItem {
  question: QuestionDisplay;
  userAnswer: string | string[] | number | null;
  isCorrect: boolean | null;
  marksObtained: number;
  timeSpent: number;
  markedForReview: boolean;
}

export interface Recommendation {
  type: 'practice' | 'test' | 'topic';
  title: string;
  description: string;
  link: string;
  icon: string;
}

// ============================================
// Previous Paper Types
// ============================================

export interface PreviousPaperSummary {
  id: string;
  title: string;
  slug: string;
  year: number;
  session: string | null;
  isOnlinePractice: boolean;
  examName?: string;
  examSlug?: string;
}

export interface PreviousPaperDetail extends PreviousPaperSummary {
  description: string | null;
  sourceAttribution: string | null;
  contentLicense: string;
  pdfUrl: string | null;
}

// ============================================
// Daily Challenge Types
// ============================================

export interface DailyChallengeData {
  id: string;
  date: string;
  title: string | null;
  questions: QuestionDisplay[];
  isCompleted: boolean;
  userAttempt?: DailyChallengeResult;
}

export interface DailyChallengeResult {
  score: number;
  maxScore: number;
  accuracy: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeTaken: number;
  rank?: number;
  percentile?: number;
  streak: number;
}

// ============================================
// Leaderboard Types
// ============================================

export type LeaderboardPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  level: number;
  score: number;
  accuracy: number;
  testsCompleted: number;
  questionsAttempted: number;
  points: number;
  isCurrentUser?: boolean;
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardStats {
  totalQuestions: number;
  totalTests: number;
  avgScore: number;
  bestScore: number;
  avgAccuracy: number;
  currentStreak: number;
  longestStreak: number;
  totalXp: number;
  level: number;
  avgTimePerQuestion: number;
}

export interface ScoreTrend {
  date: string;
  score: number;
  accuracy: number;
}

export interface TopicStrength {
  topic: string;
  strength: number; // 0-100
  questionsAttempted: number;
}

export interface RecentActivity {
  id: string;
  type: 'test' | 'practice' | 'challenge' | 'achievement';
  title: string;
  description: string;
  score?: number;
  date: string;
  link?: string;
}

// ============================================
// Search Types
// ============================================

export interface SearchResult {
  type: 'exam' | 'question' | 'topic' | 'mock_test' | 'paper';
  id: string;
  title: string;
  description: string;
  url: string;
  extra?: Record<string, string>;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
  query: string;
}

// ============================================
// Notification Types
// ============================================

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

// ============================================
// Achievement Types
// ============================================

export interface AchievementDisplay {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  xpReward: number;
  isUnlocked: boolean;
}

export interface UserAchievementDisplay {
  achievement: AchievementDisplay;
  unlockedAt: string;
}

// ============================================
// Bookmark Types
// ============================================

export interface BookmarkItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  link: string;
  createdAt: string;
}

// ============================================
// Admin Types
// ============================================

export interface AdminStats {
  totalUsers: number;
  totalQuestions: number;
  totalTests: number;
  totalAttempts: number;
  totalExams: number;
  activeUsers24h: number;
  pendingReports: number;
  todayRegistrations: number;
}

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================
// Platform Stats (Homepage)
// ============================================

export interface PlatformStats {
  totalQuestions: number;
  totalTests: number;
  totalExams: number;
  totalUsers: number;
}
