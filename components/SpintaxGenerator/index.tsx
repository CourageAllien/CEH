'use client';

import { useState, useEffect } from 'react';
import { Button, Textarea, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { copyToClipboard, downloadAsFile } from '@/lib/utils';
import { SPINTAX_LEVELS } from '@/constants/rules';
import { expandSpintax } from '@/lib/prompts/spintax-generator';

interface SpintaxBlock {
  original: string;
  spintax: string;
  options: string[];
}

interface SpintaxData {
  spintaxEmail: string;
  variationsCount: number;
  preservedElements: string[];
  spintaxBlocks?: SpintaxBlock[];
}

type SpintaxLevel = 'light' | 'medium' | 'heavy';

interface SpintaxGeneratorProps {
  initialTemplate?: string;
}

export function SpintaxGenerator({ initialTemplate }: SpintaxGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailTemplate, setEmailTemplate] = useState(initialTemplate || '');
  const [level, setLevel] = useState<SpintaxLevel>('medium');
  const [spintaxData, setSpintaxData] = useState<SpintaxData | null>(null);
  const [previewText, setPreviewText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialTemplate) {
      setEmailTemplate(initialTemplate);
    }
  }, [initialTemplate]);

  const handleSubmit = async () => {
    if (!emailTemplate.trim()) {
      setError('Please enter an email template');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-spintax', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailTemplate, level }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate spintax');
      }

      const data = await response.json();
      setSpintaxData(data);
      setPreviewText(expandSpintax(data.spintaxEmail));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopySpintax = async () => {
    if (spintaxData) {
      await copyToClipboard(spintaxData.spintaxEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (spintaxData) {
      downloadAsFile(spintaxData.spintaxEmail, 'spintax-email.txt', 'text/plain');
    }
  };

  const handleRefreshPreview = () => {
    if (spintaxData) {
      setPreviewText(expandSpintax(spintaxData.spintaxEmail));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Spintax Generator</CardTitle>
          <p className="text-sm text-slate-400 mt-1">
            Add spintax variations for deliverability and A/B testing
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              label="Email Template"
              placeholder="Paste your email template (with or without variables)..."
              value={emailTemplate}
              onChange={(e) => setEmailTemplate(e.target.value)}
              rows={10}
              helperText="The email you want to add spintax variations to"
            />

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Spintax Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(SPINTAX_LEVELS) as SpintaxLevel[]).map((levelKey) => (
                  <button
                    key={levelKey}
                    onClick={() => setLevel(levelKey)}
                    className={`p-3 rounded-lg border transition-all text-left ${
                      level === levelKey
                        ? 'border-violet-500 bg-violet-500/20 text-white'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <p className="font-medium capitalize">{levelKey}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {SPINTAX_LEVELS[levelKey].description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={handleSubmit} loading={loading} className="w-full" size="lg">
              Generate Spintax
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
        {spintaxData ? (
          <>
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Spintax Output</CardTitle>
                    <p className="text-sm text-slate-400 mt-1">
                      {spintaxData.variationsCount.toLocaleString()} possible variations
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopySpintax}>
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownload}>
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 max-h-64 overflow-y-auto">
                  <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">
                    {spintaxData.spintaxEmail}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Preview (One Variation)</CardTitle>
                  <Button variant="ghost" size="sm" onClick={handleRefreshPreview}>
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                  <div className="text-sm text-slate-300 whitespace-pre-wrap">
                    {previewText}
                  </div>
                </div>
              </CardContent>
            </Card>

            {spintaxData.spintaxBlocks && spintaxData.spintaxBlocks.length > 0 && (
              <Card variant="bordered">
                <CardHeader>
                  <CardTitle>Spintax Blocks ({spintaxData.spintaxBlocks.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {spintaxData.spintaxBlocks.map((block, index) => (
                      <div
                        key={index}
                        className="bg-slate-900 rounded-lg p-3 border border-slate-700"
                      >
                        <p className="text-xs text-slate-500 mb-1">Original:</p>
                        <p className="text-sm text-slate-400 mb-2">"{block.original}"</p>
                        <p className="text-xs text-slate-500 mb-1">Options:</p>
                        <div className="flex flex-wrap gap-1">
                          {block.options.map((option, i) => (
                            <Badge key={i} variant="default">
                              {option}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {spintaxData.preservedElements.length > 0 && (
              <Card variant="bordered">
                <CardHeader>
                  <CardTitle>Preserved Elements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {spintaxData.preservedElements.map((element, index) => (
                      <Badge key={index} variant="success">
                        {element}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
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
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <h3 className="text-lg font-medium text-slate-400 mb-2">
                No spintax generated yet
              </h3>
              <p className="text-sm text-slate-500">
                Paste an email template and select a level to<br />
                generate spintax variations
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
