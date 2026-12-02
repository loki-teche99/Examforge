'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminNewMockTestPage() {
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    examId: '',
    description: '',
    instructions: '1. Total duration of exam is displayed at top right.\n2. Negative marking applies for wrong answers.\n3. Test auto-submits when time expires.',
    duration: '180',
    totalMarks: '100',
    totalQuestions: '65',
    passingMarks: '35',
    defaultMarks: '1',
    defaultNegativeMarks: '0.33',
    isPublished: true,
    isFree: true,
    randomizeQuestions: true,
    randomizeOptions: true,
  });

  useEffect(() => {
    fetch('/api/exams')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          setExams(d.data);
          if (d.data.length > 0) {
            setFormData((prev) => ({ ...prev, examId: d.data[0].id }));
          }
        }
      })
      .catch(console.error);
  }, []);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Test name is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await fetch('/api/admin/mock-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/admin/mock-tests');
      } else {
        setError(data.error || 'Failed to create mock test');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/admin/mock-tests">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">Create New Mock Test</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Test Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. GATE CSE Full Length Mock Test 1"
                  required
                />
              </div>

              <div>
                <Label htmlFor="examId">Exam Category</Label>
                <select
                  id="examId"
                  name="examId"
                  value={formData.examId}
                  onChange={handleChange}
                  className="w-full mt-1.5 h-10 px-3 border border-slate-300 rounded-md bg-white text-sm"
                  required
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Short Description</Label>
              <Input
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Comprehensive full-length test according to the latest syllabus pattern"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="duration">Duration (Minutes)</Label>
                <Input
                  id="duration"
                  name="duration"
                  type="number"
                  value={formData.duration}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="totalMarks">Total Marks</Label>
                <Input
                  id="totalMarks"
                  name="totalMarks"
                  type="number"
                  value={formData.totalMarks}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="totalQuestions">Total Questions</Label>
                <Input
                  id="totalQuestions"
                  name="totalQuestions"
                  type="number"
                  value={formData.totalQuestions}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="passingMarks">Passing Marks</Label>
                <Input
                  id="passingMarks"
                  name="passingMarks"
                  type="number"
                  value={formData.passingMarks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="instructions">Test Instructions (Markdown supported)</Label>
              <Textarea
                id="instructions"
                name="instructions"
                rows={4}
                value={formData.instructions}
                onChange={handleChange}
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="randomizeQuestions"
                  checked={formData.randomizeQuestions}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Randomize Question Order
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="randomizeOptions"
                  checked={formData.randomizeOptions}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Randomize Option Order
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={formData.isPublished}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Publish Immediately
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link href="/admin/mock-tests">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Creating...' : 'Create Mock Test'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
