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

export default function AdminNewPaperPage() {
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    examId: '',
    year: '2024',
    session: 'Forenoon',
    description: '',
    sourceAttribution: 'Official examination authority public release',
    contentLicense: 'PUBLIC_DOMAIN',
    pdfUrl: '',
    isOnlinePractice: true,
    isPublished: true,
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
    if (!formData.title.trim()) {
      setError('Paper title is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await fetch('/api/admin/previous-papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/admin/previous-papers');
      } else {
        setError(data.error || 'Failed to add paper');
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
        <Link href="/admin/previous-papers">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Previous Papers
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">Add Previous Paper</CardTitle>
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
                <Label htmlFor="title">Paper Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. GATE CSE 2024 Question Paper"
                  required
                />
              </div>

              <div>
                <Label htmlFor="examId">Exam</Label>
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  name="year"
                  type="number"
                  value={formData.year}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="session">Session / Shift</Label>
                <Input
                  id="session"
                  name="session"
                  value={formData.session}
                  onChange={handleChange}
                  placeholder="e.g. Morning / Afternoon / Shift 1"
                />
              </div>
              <div>
                <Label htmlFor="contentLicense">Content License</Label>
                <select
                  id="contentLicense"
                  name="contentLicense"
                  value={formData.contentLicense}
                  onChange={handleChange}
                  className="w-full mt-1.5 h-10 px-3 border border-slate-300 rounded-md bg-white text-sm"
                >
                  <option value="PUBLIC_DOMAIN">Public Domain</option>
                  <option value="ORIGINAL">Original Platform Content</option>
                  <option value="CREATIVE_COMMONS">Creative Commons</option>
                  <option value="LICENSED">Licensed / Authorized</option>
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="sourceAttribution">Source Attribution</Label>
              <Input
                id="sourceAttribution"
                name="sourceAttribution"
                value={formData.sourceAttribution}
                onChange={handleChange}
                placeholder="e.g. Official GATE 2024 Organising Institute"
              />
            </div>

            <div>
              <Label htmlFor="pdfUrl">PDF Download URL (Optional)</Label>
              <Input
                id="pdfUrl"
                name="pdfUrl"
                value={formData.pdfUrl}
                onChange={handleChange}
                placeholder="https://example.com/papers/gate2024.pdf"
              />
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isOnlinePractice"
                  checked={formData.isOnlinePractice}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Enable Interactive Online Practice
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
              <Link href="/admin/previous-papers">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Adding...' : 'Add Previous Paper'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
