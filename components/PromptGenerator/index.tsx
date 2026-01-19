'use client';

import { useState } from 'react';
import { Button, Input, Textarea, Select, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { copyToClipboard } from '@/lib/utils';
import { PROMPT_TYPES } from '@/constants/rules';

interface PromptData {
  prompt: string;
  inputVariables: string[];
  outputFormat: string;
  exampleOutput?: string;
  forbiddenPhrases?: string[];
}

const VARIABLE_TYPE_OPTIONS = Object.keys(PROMPT_TYPES).map(key => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
  description: PROMPT_TYPES[key as keyof typeof PROMPT_TYPES].purpose
}));

export function PromptGenerator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variableType, setVariableType] = useState('');
  const [promptData, setPromptData] = useState<PromptData | null>(null);
  const [copied, setCopied] = useState(false);

  // Business context fields
  const [clientName, setClientName] = useState('');
  const [typicalResults, setTypicalResults] = useState('');
  const [typicalClients, setTypicalClients] = useState('');
  const [challengesSolved, setChallengesSolved] = useState('');

  const handleSubmit = async () => {
    if (!variableType) {
      setError('Please select a variable type');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const businessContext = clientName ? {
        clientName,
        typicalResults: typicalResults.split('\n').filter(Boolean),
        typicalClients: typicalClients.split('\n').filter(Boolean),
        challengesSolved: challengesSolved.split('\n').filter(Boolean),
      } : undefined;

      const response = await fetch('/api/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variableType, businessContext }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate prompt');
      }

      const data = await response.json();
      setPromptData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (promptData) {
      await copyToClipboard(promptData.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Prompt Generator</CardTitle>
          <p className="text-sm text-slate-400 mt-1">
            Generate AI prompts for personalization variables
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Select
              label="Variable Type"
              options={VARIABLE_TYPE_OPTIONS}
              value={variableType}
              onChange={(e) => setVariableType(e.target.value)}
              helperText="Select the type of variable you want to create a prompt for"
            />

            <div className="border-t border-slate-700 pt-4 mt-4">
              <h4 className="text-sm font-medium text-slate-300 mb-3">
                Business Context (Optional)
              </h4>
              <p className="text-xs text-slate-500 mb-4">
                Add your business details for case study matching prompts
              </p>

              <div className="space-y-3">
                <Input
                  label="Your Client/Company Name"
                  placeholder="Acme Corp"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />

                <Textarea
                  label="Typical Results (one per line)"
                  placeholder="Doubled outbound meetings in 60 days&#10;Added $40K MRR from cold outreach&#10;Cut prospecting time by 70%"
                  value={typicalResults}
                  onChange={(e) => setTypicalResults(e.target.value)}
                  rows={3}
                />

                <Textarea
                  label="Typical Clients (one per line)"
                  placeholder="B2B SaaS companies&#10;Marketing agencies&#10;Enterprise sales teams"
                  value={typicalClients}
                  onChange={(e) => setTypicalClients(e.target.value)}
                  rows={3}
                />

                <Textarea
                  label="Challenges You Solve (one per line)"
                  placeholder="Inconsistent pipeline&#10;SDR burnout&#10;Low reply rates"
                  value={challengesSolved}
                  onChange={(e) => setChallengesSolved(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <Button onClick={handleSubmit} loading={loading} className="w-full" size="lg">
              Generate Prompt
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
        {promptData ? (
          <>
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated Prompt</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleCopyPrompt}>
                    {copied ? 'Copied!' : 'Copy Prompt'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 max-h-96 overflow-y-auto">
                  <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">
                    {promptData.prompt}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card variant="bordered">
              <CardHeader>
                <CardTitle>Prompt Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
                    Required Input Variables
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {promptData.inputVariables.map((variable, index) => (
                      <code key={index} className="text-violet-400 bg-slate-800 px-2 py-1 rounded text-sm">
                        {`{{${variable}}}`}
                      </code>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
                    Output Format
                  </p>
                  <p className="text-sm text-slate-300">{promptData.outputFormat}</p>
                </div>

                {promptData.exampleOutput && (
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
                      Example Output
                    </p>
                    <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                      <p className="text-sm text-emerald-400 font-mono">
                        {promptData.exampleOutput}
                      </p>
                    </div>
                  </div>
                )}

                {promptData.forbiddenPhrases && promptData.forbiddenPhrases.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
                      Forbidden Phrases
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {promptData.forbiddenPhrases.map((phrase, index) => (
                        <Badge key={index} variant="error">
                          {phrase}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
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
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
              <h3 className="text-lg font-medium text-slate-400 mb-2">
                No prompt generated yet
              </h3>
              <p className="text-sm text-slate-500">
                Select a variable type and click "Generate Prompt"<br />
                to create a ready-to-use AI prompt
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
