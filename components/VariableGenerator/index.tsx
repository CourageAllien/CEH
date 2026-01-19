'use client';

import { useState, useEffect } from 'react';
import { Button, Textarea, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { copyToClipboard, downloadAsFile } from '@/lib/utils';

interface Variable {
  name: string;
  category: 'personalization' | 'segmentation' | 'offer';
  description: string;
  originalText: string;
  effort: 'High' | 'Low';
  instructions: string;
}

interface VariableData {
  rawTemplate: string;
  variables: Variable[];
  csvHeaders: string[];
}

interface VariableGeneratorProps {
  initialEmail?: string;
  onSendToSpintax?: (template: string) => void;
}

export function VariableGenerator({ initialEmail, onSendToSpintax }: VariableGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cleanEmail, setCleanEmail] = useState(initialEmail || '');
  const [variableData, setVariableData] = useState<VariableData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialEmail) {
      setCleanEmail(initialEmail);
    }
  }, [initialEmail]);

  const handleSubmit = async () => {
    if (!cleanEmail.trim()) {
      setError('Please enter an email to analyze');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-variables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cleanEmail }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate variables');
      }

      const data = await response.json();
      setVariableData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTemplate = async () => {
    if (variableData) {
      await copyToClipboard(variableData.rawTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadCSV = () => {
    if (variableData) {
      const csvContent = variableData.csvHeaders.join(',');
      downloadAsFile(csvContent, 'email-variables.csv', 'text/csv');
    }
  };

  const handleSendToSpintax = () => {
    if (variableData && onSendToSpintax) {
      onSendToSpintax(variableData.rawTemplate);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'personalization': return 'error';
      case 'segmentation': return 'warning';
      case 'offer': return 'info';
      default: return 'default';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Variable Generator</CardTitle>
          <p className="text-sm text-slate-400 mt-1">
            Paste a clean email to identify and extract personalization variables
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              label="Clean Email"
              placeholder="Paste your generated or written email here..."
              value={cleanEmail}
              onChange={(e) => setCleanEmail(e.target.value)}
              rows={12}
              helperText="Paste the email you want to convert to a template with variables"
            />

            <Button onClick={handleSubmit} loading={loading} className="w-full" size="lg">
              Generate Variables
            </Button>

            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
                {error}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {variableData ? (
          <>
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Raw Template</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyTemplate}>
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    {onSendToSpintax && (
                      <Button variant="outline" size="sm" onClick={handleSendToSpintax}>
                        → Spintax
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                  <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">
                    {variableData.rawTemplate}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Detected Variables ({variableData.variables.length})</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleDownloadCSV}>
                    Download CSV Headers
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {variableData.variables.map((variable, index) => (
                    <div
                      key={index}
                      className="bg-slate-900 rounded-lg p-4 border border-slate-700"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <code className="text-violet-400 font-mono text-sm">
                          {`{{${variable.name}}}`}
                        </code>
                        <Badge variant={getCategoryColor(variable.category) as 'success' | 'warning' | 'error' | 'info' | 'default'}>
                          {variable.category}
                        </Badge>
                        <Badge variant={variable.effort === 'High' ? 'error' : 'success'}>
                          {variable.effort} effort
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-400 mb-2">{variable.description}</p>
                      <div className="text-xs text-slate-500">
                        <span className="font-medium">Original:</span> "{variable.originalText}"
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        <span className="font-medium">How to find:</span> {variable.instructions}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card variant="bordered">
              <CardHeader>
                <CardTitle>CSV Headers</CardTitle>
              </CardHeader>
              <CardContent>
                <code className="text-sm text-emerald-400 font-mono bg-slate-900 p-3 rounded-lg block">
                  {variableData.csvHeaders.join(', ')}
                </code>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="h-full flex items-center justify-center bg-slate-800/30 rounded-xl border border-slate-700 border-dashed p-12">
            <div className="text-center">
              <svg
                className="mx-auto h-16 w-16 text-slate-600 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                />
              </svg>
              <h3 className="text-lg font-medium text-slate-400 mb-2">
                No variables generated yet
              </h3>
              <p className="text-sm text-slate-500">
                Paste an email and click "Generate Variables" to<br />
                identify personalization opportunities
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
