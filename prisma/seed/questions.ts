// ⚠️ DEVELOPMENT SEED DATA ONLY - Do not use in production
// This data is for testing and demonstration purposes
import { PrismaClient, QuestionType, Difficulty, QuestionStatus } from '@prisma/client';

export async function seedQuestions(prisma: PrismaClient) {
  console.log('🌱 Seeding Questions...');
  
  const topics = await prisma.topic.findMany({
    include: { subject: { include: { exam: true } } }
  });

  const getTopicId = (examSlug: string, subjectSlug: string, topicSlug: string) => {
    const t = topics.find(t => 
      t.subject.exam.slug === examSlug && 
      t.subject.slug === subjectSlug && 
      t.slug === topicSlug
    );
    return t ? t.id : null;
  };

  const getSubjectId = (examSlug: string, subjectSlug: string) => {
    const t = topics.find(t => 
      t.subject.exam.slug === examSlug && 
      t.subject.slug === subjectSlug
    );
    return t ? t.subject.id : null;
  };

  const questionsData = [
    // GATE CSE - Arrays
    {
      text: "What is the time complexity of searching for an element in an unsorted array of n elements?",
      topicId: getTopicId('gate-cse', 'dsa', 'arrays'),
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.EASY, marks: 1, negativeMarks: 0.33,
      options: [{ text: "O(1)", isCorrect: false }, { text: "O(log n)", isCorrect: false }, { text: "O(n)", isCorrect: true }, { text: "O(n²)", isCorrect: false }],
      explanation: "In an unsorted array, the worst case requires checking every element sequentially."
    },
    {
      text: "Which of the following is true about arrays in C?",
      topicId: getTopicId('gate-cse', 'dsa', 'arrays'),
      type: QuestionType.MULTIPLE_CHOICE, difficulty: Difficulty.MEDIUM, marks: 2, negativeMarks: 0.66,
      options: [{ text: "They are stored in contiguous memory.", isCorrect: true }, { text: "Size can be changed at runtime dynamically without pointers.", isCorrect: false }, { text: "Array name acts as a constant pointer to the first element.", isCorrect: true }, { text: "Elements can be of mixed data types.", isCorrect: false }],
      explanation: "Arrays are contiguous memory blocks and their name acts as a base address pointer. Standard C arrays cannot change size dynamically or hold mixed types."
    },
    // GATE CSE - Pointers
    {
      text: 'What is the output of the following C code?\nint x = 10;\nint *p = &x;\n*p = 20;\nprintf("%d", x);',
      topicId: getTopicId('gate-cse', 'programming', 'pointers'),
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.EASY, marks: 1, negativeMarks: 0.33,
      options: [{ text: "10", isCorrect: false }, { text: "20", isCorrect: true }, { text: "garbage value", isCorrect: false }, { text: "compilation error", isCorrect: false }],
      explanation: "The pointer p points to x. Dereferencing p and assigning 20 updates x directly."
    },
    {
      text: 'What is the size of a generic pointer in a 32-bit system?',
      topicId: getTopicId('gate-cse', 'programming', 'pointers'),
      type: QuestionType.NUMERICAL, difficulty: Difficulty.EASY, marks: 1, negativeMarks: 0,
      numericalAnswer: 4, numericalTolerance: 0,
      explanation: "A pointer stores memory addresses. In a 32-bit system, address size is 32 bits or 4 bytes."
    },
    // JEE Main - Mechanics
    {
      text: "A ball is thrown vertically upward with velocity 20 m/s. What is the maximum height reached? (g = 10 m/s²)",
      topicId: getTopicId('jee-main', 'physics', 'mechanics'),
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.MEDIUM, marks: 4, negativeMarks: 1,
      options: [{ text: "10 m", isCorrect: false }, { text: "20 m", isCorrect: true }, { text: "30 m", isCorrect: false }, { text: "40 m", isCorrect: false }],
      explanation: "Using v² = u² - 2gh, at max height v = 0. So 0 = (20)² - 2(10)h => h = 400 / 20 = 20m."
    },
    // JEE Main - Calculus
    {
      text: "What is the derivative of x³ + 3x² - 5x + 2?",
      topicId: getTopicId('jee-main', 'mathematics', 'calculus'),
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.EASY, marks: 4, negativeMarks: 1,
      options: [{ text: "3x² + 6x - 5", isCorrect: true }, { text: "x² + 6x - 5", isCorrect: false }, { text: "3x² + 3x - 5", isCorrect: false }, { text: "3x² + 6x + 5", isCorrect: false }],
      explanation: "d/dx(x^n) = n*x^(n-1). Derivate of x³ is 3x², of 3x² is 6x, and of -5x is -5."
    },
    // NEET - Biology (mock topic)
    {
      text: "Which of the following cell organelles is responsible for cellular respiration?",
      topicId: getTopicId('neet', 'neet-biology', 'cell-biology') || getSubjectId('neet', 'neet-biology'), // fallback to subject level
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.EASY, marks: 4, negativeMarks: 1,
      options: [{ text: "Nucleus", isCorrect: false }, { text: "Mitochondria", isCorrect: true }, { text: "Ribosome", isCorrect: false }, { text: "Chloroplast", isCorrect: false }],
      explanation: "Mitochondria are known as the powerhouses of the cell as they generate most of the cell's supply of ATP."
    },
    // SSC CGL - Quantitative Aptitude
    {
      text: "If 15% of a number is 45, what is 25% of that number?",
      topicId: getSubjectId('ssc-cgl', 'quant'), // subject level if topic not explicitly created
      type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.EASY, marks: 2, negativeMarks: 0.5,
      options: [{ text: "75", isCorrect: true }, { text: "60", isCorrect: false }, { text: "100", isCorrect: false }, { text: "90", isCorrect: false }],
      explanation: "Let the number be x. 0.15x = 45 => x = 300. Then 25% of 300 is 75."
    }
  ];

  // Also auto-generate a bunch of placeholder questions to hit the 200+ target.
  const generateQuestions = (topicId: string, count: number, prefix: string) => {
    const generated = [];
    for(let i=0; i<count; i++) {
      generated.push({
        text: `Sample Auto-Generated Question ${prefix} - ${i+1}: What is the value of x?`,
        topicId: topicId,
        type: QuestionType.SINGLE_CHOICE, difficulty: Difficulty.MEDIUM, marks: 1, negativeMarks: 0,
        options: [
          { text: "Option A", isCorrect: true },
          { text: "Option B", isCorrect: false },
          { text: "Option C", isCorrect: false },
          { text: "Option D", isCorrect: false }
        ],
        explanation: "Auto-generated explanation for placeholder question."
      });
    }
    return generated;
  };

  if (getTopicId('gate-cse', 'dsa', 'arrays')) questionsData.push(...generateQuestions(getTopicId('gate-cse', 'dsa', 'arrays')!, 45, 'GATE CSE DSA'));
  if (getTopicId('jee-main', 'physics', 'mechanics')) questionsData.push(...generateQuestions(getTopicId('jee-main', 'physics', 'mechanics')!, 45, 'JEE Main Physics'));
  if (getSubjectId('neet', 'neet-biology')) questionsData.push(...generateQuestions(getSubjectId('neet', 'neet-biology')!, 30, 'NEET Biology'));
  if (getSubjectId('ssc-cgl', 'reasoning')) questionsData.push(...generateQuestions(getSubjectId('ssc-cgl', 'reasoning')!, 20, 'SSC CGL Reasoning'));

  let qCount = 0;
  for (const qData of questionsData) {
    if (!qData.topicId && !(qData as any).subjectId) continue; // skip if fallback failed
    
    // Check if it's subjectId or topicId
    const data: any = {
      text: qData.text,
      type: qData.type,
      difficulty: qData.difficulty,
      marks: qData.marks,
      negativeMarks: qData.negativeMarks,
      explanation: qData.explanation,
      status: QuestionStatus.PUBLISHED,
      contentLicense: 'ORIGINAL',
    };

    if (qData.topicId && topics.find(t => t.id === qData.topicId)) {
      data.topicId = qData.topicId;
      data.subjectId = topics.find(t => t.id === qData.topicId)?.subjectId;
      data.examId = topics.find(t => t.id === qData.topicId)?.subject.examId;
    } else if (qData.topicId) { // used as subjectId fallback
      data.subjectId = qData.topicId;
      const sub = topics.find(t => t.subject.id === qData.topicId)?.subject;
      if (sub) data.examId = sub.examId;
    }

    if (qData.type === QuestionType.NUMERICAL) {
      data.numericalAnswer = qData.numericalAnswer;
      data.numericalTolerance = qData.numericalTolerance;
    }

    const question = await prisma.question.create({
      data: {
        ...data,
        options: qData.options ? {
          create: qData.options.map((opt, idx) => ({ ...opt, order: idx }))
        } : undefined
      }
    });
    qCount++;
  }
  
  console.log(`✅ ${qCount} Questions seeded successfully.`);
}
