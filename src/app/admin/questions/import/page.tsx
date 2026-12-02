'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminImportQuestionsPage() {
  const router = useRouter();
  const [jsonText, setJsonText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ imported: number; errors: number } | null>(null);
  const [error, setError] = useState('');

  const sampleJson = `[
  {
    "text": "What is the time complexity of binary search on a sorted array of size n?",
    "type": "SINGLE_CHOICE",
    "difficulty": "EASY",
    "marks": 1,
    "negativeMarks": 0.33,
    "explanation": "Binary search divides the search space in half at each step, giving O(log n) complexity.",
    "options": [
      { "text": "O(1)", "isCorrect": false },
      { "text": "O(log n)", "isCorrect": true },
      { "text": "O(n)", "isCorrect": false },
      { "text": "O(n log n)", "isCorrect": false }
    ]
  }
]`;

  const handleImport = async () => {
    try {
      setLoading(true);
      setError('');
      setResult(null);

      let parsed;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        setError('Invalid JSON format. Please check syntax.');
        setLoading(false);
        return;
      }

      if (!Array.isArray(parsed)) {
        setError('Root of JSON must be an array of question objects.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/admin/questions/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: parsed }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.error || 'Failed to import questions');
      }
    } catch {
      setError('An unexpected error occurred during import.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/admin/questions">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Questions
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Upload className="h-5 w-5 text-blue-600" /> Bulk Import Questions (JSON)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-slate-600">
            Paste an array of question objects in JSON format to quickly bulk-import into the question bank.
          </p>

          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {result && (
            <div className="p-4 text-sm text-green-800 bg-green-50 border border-green-200 rounded-md flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span>
                  Successfully imported <strong>{result.imported}</strong> questions ({result.errors} errors).
                </span>
              </div>
              <Button size="sm" onClick={() => router.push('/admin/questions')}>
                View Questions
              </Button>
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <Label htmlFor="jsonText">Questions JSON Array</Label>
              <button
                type="button"
                onClick={() => setJsonText(sampleJson)}
                className="text-xs text-blue-600 hover:underline"
              >
                Load Sample JSON
              </button>
            </div>
            <Textarea
              id="jsonText"
              rows={12}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste JSON array here..."
              className="font-mono text-xs"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Link href="/admin/questions">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button
              onClick={handleImport}
              disabled={loading || !jsonText.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Importing...' : 'Start Import'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
