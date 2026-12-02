'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminNewQuestionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [type, setType] = useState('SINGLE_CHOICE');
  const [text, setText] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [marks, setMarks] = useState('1');
  const [negativeMarks, setNegativeMarks] = useState('0.33');
  const [explanation, setExplanation] = useState('');
  const [numericalAnswer, setNumericalAnswer] = useState('');
  const [numericalTolerance, setNumericalTolerance] = useState('0');

  const [options, setOptions] = useState([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);

  const handleOptionTextChange = (idx: number, val: string) => {
    const updated = [...options];
    updated[idx].text = val;
    setOptions(updated);
  };

  const handleCorrectChange = (idx: number) => {
    if (type === 'SINGLE_CHOICE' || type === 'TRUE_FALSE') {
      const updated = options.map((opt, i) => ({
        ...opt,
        isCorrect: i === idx,
      }));
      setOptions(updated);
    } else {
      const updated = [...options];
      updated[idx].isCorrect = !updated[idx].isCorrect;
      setOptions(updated);
    }
  };

  const addOption = () => {
    setOptions([...options, { text: '', isCorrect: false }]);
  };

  const removeOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Question prompt is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const payload: any = {
        text,
        type,
        difficulty,
        marks: parseFloat(marks) || 1,
        negativeMarks: parseFloat(negativeMarks) || 0,
        explanation,
        status: 'PUBLISHED',
      };

      if (type === 'NUMERICAL') {
        payload.numericalAnswer = parseFloat(numericalAnswer) || 0;
        payload.numericalTolerance = parseFloat(numericalTolerance) || 0;
      } else {
        payload.options = options.filter((o) => o.text.trim().length > 0);
        if (payload.options.length < 2) {
          setError('At least two options with text are required');
          setLoading(false);
          return;
        }
      }

      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/admin/questions');
      } else {
        setError(data.error || 'Failed to create question');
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
        <Link href="/admin/questions">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Questions
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">Create New Question</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="type">Question Type</Label>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full mt-1.5 h-10 px-3 border border-slate-300 rounded-md bg-white text-sm"
                >
                  <option value="SINGLE_CHOICE">Single Choice MCQ</option>
                  <option value="MULTIPLE_CHOICE">Multiple Choice (Multi-Select)</option>
                  <option value="NUMERICAL">Numerical Answer</option>
                  <option value="TRUE_FALSE">True / False</option>
                </select>
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full mt-1.5 h-10 px-3 border border-slate-300 rounded-md bg-white text-sm"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                  <option value="VERY_HARD">Very Hard</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="marks">Marks (+)</Label>
                  <Input
                    id="marks"
                    type="number"
                    step="0.25"
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="negativeMarks">Negative (-)</Label>
                  <Input
                    id="negativeMarks"
                    type="number"
                    step="0.25"
                    value={negativeMarks}
                    onChange={(e) => setNegativeMarks(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="text">Question Prompt *</Label>
              <Textarea
                id="text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter the full question text here..."
                required
              />
            </div>

            {type === 'NUMERICAL' ? (
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border">
                <div>
                  <Label htmlFor="numAns">Correct Numerical Value</Label>
                  <Input
                    id="numAns"
                    type="number"
                    step="any"
                    value={numericalAnswer}
                    onChange={(e) => setNumericalAnswer(e.target.value)}
                    placeholder="e.g. 42.5"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="tolerance">Acceptable Tolerance (±)</Label>
                  <Input
                    id="tolerance"
                    type="number"
                    step="any"
                    value={numericalTolerance}
                    onChange={(e) => setNumericalTolerance(e.target.value)}
                    placeholder="0 for exact"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Options (Mark correct answer)</Label>
                  {type !== 'TRUE_FALSE' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addOption}
                      className="gap-1 text-xs"
                    >
                      <Plus className="h-3 w-3" /> Add Option
                    </Button>
                  )}
                </div>

                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      type={type === 'MULTIPLE_CHOICE' ? 'checkbox' : 'radio'}
                      name="correct_opt"
                      checked={opt.isCorrect}
                      onChange={() => handleCorrectChange(idx)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <Input
                      value={opt.text}
                      onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className={opt.isCorrect ? 'border-green-400 bg-green-50/30' : ''}
                      required
                    />
                    {options.length > 2 && type !== 'TRUE_FALSE' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeOption(idx)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div>
              <Label htmlFor="explanation">Solution / Explanation</Label>
              <Textarea
                id="explanation"
                rows={3}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explain why the answer is correct for student review..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link href="/admin/questions">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Saving...' : 'Create Question'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
