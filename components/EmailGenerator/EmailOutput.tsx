'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import { copyToClipboard, downloadAsFile, validateEmail } from '@/lib/utils';
import { VARIANT_LABELS } from '@/constants/skeletons';

interface Email {
  type: string;
  subject: string;
  body: string;
  wordCount: number;
  styles?: string[];
}

interface EmailOutputProps {
  data: {
    step1: Record<string, Email>;
    step2: Record<string, Email>;
    metadata: {
      style: string;
      styleNumber: number;
      generatedAt: string;
    };
  };
  onSendToVariables?: (email: string) => void;
}

export function EmailOutput({ data, onSendToVariables }: EmailOutputProps) {
  const [activeStep, setActiveStep] = useState<'step1' | 'step2'>('step1');
  const [activeVariant, setActiveVariant] = useState<string>('A');
  const [copied, setCopied] = useState(false);

  const getCurrentEmail = (): Email | null => {
    const stepData = data[activeStep];
    return stepData[activeVariant] || null;
  };

  const email = getCurrentEmail();
  const validation = email ? validateEmail({ subject: email.subject, body: email.body }) : null;

  const handleCopy = async () => {
    if (email) {
      const text = `Subject: ${email.subject}\n\n${email.body}`;
      await copyToClipboard(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyAll = async () => {
    let allEmails = '';
    
    // Step 1 emails
    allEmails += '=== STEP 1 - Initial Outreach ===\n\n';
    Object.entries(data.step1).forEach(([variant, emailData]) => {
      allEmails += `--- Variant ${variant} (${emailData.type}) ---\n`;
      allEmails += `Subject: ${emailData.subject}\n\n${emailData.body}\n\n`;
    });
    
    // Step 2 emails
    allEmails += '\n=== STEP 2 - Follow-ups ===\n\n';
    Object.entries(data.step2).forEach(([variant, emailData]) => {
      allEmails += `--- Variant ${variant} (${emailData.type}) ---\n`;
      allEmails += `Subject: ${emailData.subject}\n\n${emailData.body}\n\n`;
    });

    await copyToClipboard(allEmails);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCSV = () => {
    let csv = 'Step,Variant,Type,Subject,Body,Word Count\n';
    
    Object.entries(data.step1).forEach(([variant, emailData]) => {
      csv += `"Step 1","${variant}","${emailData.type}","${emailData.subject.replace(/"/g, '""')}","${emailData.body.replace(/"/g, '""')}",${emailData.wordCount}\n`;
    });
    
    Object.entries(data.step2).forEach(([variant, emailData]) => {
      csv += `"Step 2","${variant}","${emailData.type}","${emailData.subject.replace(/"/g, '""')}","${emailData.body.replace(/"/g, '""')}",${emailData.wordCount}\n`;
    });

    downloadAsFile(csv, 'generated-emails.csv', 'text/csv');
  };

  const handleSendToVariables = () => {
    if (email && onSendToVariables) {
      const text = `Subject: ${email.subject}\n\n${email.body}`;
      onSendToVariables(text);
    }
  };

  const variants = activeStep === 'step1' 
    ? Object.keys(data.step1) 
    : Object.keys(data.step2);

  return (
    <Card variant="elevated" className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Generated Emails</CardTitle>
            <p className="text-sm text-slate-400 mt-1">
              Style: {data.metadata.style} | Generated: {new Date(data.metadata.generatedAt).toLocaleTimeString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyAll}>
              {copied ? 'Copied!' : 'Copy All'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadCSV}>
              Download CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Step Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setActiveStep('step1'); setActiveVariant('A'); }}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeStep === 'step1'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Step 1 - Initial Outreach
          </button>
          <button
            onClick={() => { setActiveStep('step2'); setActiveVariant('A'); }}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeStep === 'step2'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Step 2 - Follow-ups
          </button>
        </div>

        {/* Variant Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {variants.map((variant) => {
            const label = activeStep === 'step1' 
              ? VARIANT_LABELS.step1[variant as keyof typeof VARIANT_LABELS.step1]
              : VARIANT_LABELS.step2[variant as keyof typeof VARIANT_LABELS.step2];
            
            return (
              <button
                key={variant}
                onClick={() => setActiveVariant(variant)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeVariant === variant
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {variant}
              </button>
            );
          })}
        </div>

        {/* Email Display */}
        {email && (
          <div className="bg-slate-900 rounded-lg p-5 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Badge variant="info">{email.type}</Badge>
                {email.styles && email.styles.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {email.styles.map((style, i) => (
                      <Badge key={i} variant="default" className="text-xs">
                        {style}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                {onSendToVariables && (
                  <Button variant="ghost" size="sm" onClick={handleSendToVariables}>
                    → Variables
                  </Button>
                )}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Subject</p>
              <p className="text-white font-medium">{email.subject}</p>
            </div>

            <div className="mb-4">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Body</p>
              <div className="text-slate-300 whitespace-pre-wrap">{email.body}</div>
            </div>

            {/* Validation Metrics */}
            {validation && (
              <div className="border-t border-slate-700 pt-4 mt-4">
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Words:</span>
                    <Badge variant={validation.metrics.totalWords <= 80 ? 'success' : 'warning'}>
                      {validation.metrics.totalWords}/80
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">First Line:</span>
                    <Badge variant={validation.metrics.firstLineWords <= 12 ? 'success' : 'warning'}>
                      {validation.metrics.firstLineWords}/12 words
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Sentences:</span>
                    <Badge variant={validation.metrics.sentences <= 4 ? 'success' : 'warning'}>
                      {validation.metrics.sentences}/4
                    </Badge>
                  </div>
                </div>
                {validation.warnings.length > 0 && (
                  <div className="mt-2">
                    {validation.warnings.map((warning, i) => (
                      <p key={i} className="text-xs text-amber-400">{warning}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
