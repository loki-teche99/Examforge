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

export default function AdminNewExamPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    description: '',
    shortDescription: '',
    conductingAuthority: '',
    eligibility: '',
    officialWebsite: '',
    examPattern: '',
    isPublished: true,
    isFeatured: true,
  });

  useEffect(() => {
    fetch('/api/admin/exams')
      .then((r) => r.json())
      .then((d) => {
        // Fetch categories or fallback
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
      setError('Exam name is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await fetch('/api/admin/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/admin/exams');
      } else {
        setError(data.error || 'Failed to create exam');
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
        <Link href="/admin/exams">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Exams
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">Create New Exam</CardTitle>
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
                <Label htmlFor="name">Exam Title *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. GATE Computer Science & IT"
                  required
                />
              </div>

              <div>
                <Label htmlFor="conductingAuthority">Conducting Authority</Label>
                <Input
                  id="conductingAuthority"
                  name="conductingAuthority"
                  value={formData.conductingAuthority}
                  onChange={handleChange}
                  placeholder="e.g. Indian Institute of Technology (IIT)"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="shortDescription">Short Tagline</Label>
              <Input
                id="shortDescription"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder="National level entrance exam for postgraduate engineering programs"
              />
            </div>

            <div>
              <Label htmlFor="description">Full Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Comprehensive details about the exam syllabus, eligibility, and preparation roadmap..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="eligibility">Eligibility Criteria</Label>
                <Input
                  id="eligibility"
                  name="eligibility"
                  value={formData.eligibility}
                  onChange={handleChange}
                  placeholder="e.g. Bachelor's degree in Engineering / Technology"
                />
              </div>

              <div>
                <Label htmlFor="officialWebsite">Official Website URL</Label>
                <Input
                  id="officialWebsite"
                  name="officialWebsite"
                  value={formData.officialWebsite}
                  onChange={handleChange}
                  placeholder="https://gate2025.iitr.ac.in"
                />
              </div>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Feature on Homepage
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={formData.isPublished}
                  onChange={handleChange}
                  className="rounded text-blue-600 h-4 w-4"
                />
                Publish Live
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link href="/admin/exams">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Creating...' : 'Create Exam'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
