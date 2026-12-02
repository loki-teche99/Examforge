import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, CheckCircle, Target, Users } from 'lucide-react';
// import { getPlatformStats } from '@/services/analytics.service';
// import { getFeaturedExams } from '@/services/exam.service';

export const metadata = {
  title: 'ExamForge | Practice Smarter, Test Yourself',
};

export default async function HomePage() {
  // Mock data for initial UI setup
  const stats = { questions: '50k+', tests: '1,200+', exams: '45', learners: '100k+' };
  const featuredExams = [
    { slug: 'jee-main', name: 'JEE Main', description: 'Engineering Entrance', count: 120 },
    { slug: 'neet', name: 'NEET UG', description: 'Medical Entrance', count: 150 },
    { slug: 'upsc', name: 'UPSC CSE', description: 'Civil Services', count: 80 },
    { slug: 'gate', name: 'GATE', description: 'PG Engineering', count: 95 },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-6 py-24 md:py-32 lg:py-40 bg-gradient-to-br from-primary/10 via-background to-secondary overflow-hidden">
        <div className="container mx-auto text-center relative z-10 max-w-4xl">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground mb-6">
            Can you beat today's <span className="text-primary">challenge?</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Practice smarter, test yourself, and improve your rank every day. The ultimate platform for competitive exams.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" asChild className="text-lg px-8 py-6 h-auto">
              <Link href="/daily-challenge">
                Start Daily Challenge <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6 h-auto">
              <Link href="/mock-tests">Explore Mock Tests</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl shadow-sm border">
              <BookOpen className="h-10 w-10 text-primary mb-4" />
              <div className="text-4xl font-bold mb-2">{stats.questions}</div>
              <div className="text-muted-foreground font-medium">Questions Available</div>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl shadow-sm border">
              <Target className="h-10 w-10 text-primary mb-4" />
              <div className="text-4xl font-bold mb-2">{stats.tests}</div>
              <div className="text-muted-foreground font-medium">Mock Tests</div>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl shadow-sm border">
              <CheckCircle className="h-10 w-10 text-primary mb-4" />
              <div className="text-4xl font-bold mb-2">{stats.exams}</div>
              <div className="text-muted-foreground font-medium">Exams Covered</div>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl shadow-sm border">
              <Users className="h-10 w-10 text-primary mb-4" />
              <div className="text-4xl font-bold mb-2">{stats.learners}</div>
              <div className="text-muted-foreground font-medium">Active Learners</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Exams Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">Featured Exams</h2>
              <p className="text-muted-foreground text-lg">Top categories popular among our learners.</p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/exams">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredExams.map((exam) => (
              <Link key={exam.slug} href={`/exams/${exam.slug}`} className="group block">
                <div className="border bg-card text-card-foreground rounded-xl p-6 h-full transition-all hover:shadow-md hover:border-primary/50 relative overflow-hidden">
                  <div className="mb-4">
                    <h3 className="font-bold text-xl mb-1 group-hover:text-primary transition-colors">{exam.name}</h3>
                    <p className="text-muted-foreground text-sm">{exam.description}</p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-primary">
                    {exam.count} Mock Tests &rarr;
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6 max-w-5xl text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-16">How ExamForge Works</h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-6">1</div>
              <h3 className="text-xl font-bold mb-3">Choose Your Exam</h3>
              <p className="text-muted-foreground">Select from our wide range of competitive and entrance exams.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-6">2</div>
              <h3 className="text-xl font-bold mb-3">Practice Daily</h3>
              <p className="text-muted-foreground">Take topic-wise tests, full mock tests, and daily challenges.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-6">3</div>
              <h3 className="text-xl font-bold mb-3">Analyze & Improve</h3>
              <p className="text-muted-foreground">Review detailed analytics to find weak spots and improve your rank.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground text-center">
        <div className="container mx-auto px-6 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to crack your dream exam?</h2>
          <p className="text-primary-foreground/80 text-lg mb-10">
            Join thousands of successful students who prepared with ExamForge. Start your journey today for free.
          </p>
          <Button size="lg" variant="secondary" asChild className="text-lg px-8 h-14">
            <Link href="/register">Create Free Account</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
