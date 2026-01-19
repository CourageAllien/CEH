'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface EmailVariant {
  clean: string;
  raw: string;
}

interface EmailData {
  step1: Record<string, EmailVariant>;
  step2: Record<string, EmailVariant>;
  variables: string[];
  metadata: {
    style: string;
    styleNumber: number;
    generatedAt: string;
  };
}

interface SpintaxEmail {
  variant: string;
  step: string;
  original: string;
  spintax: string;
}

export default function SpintaxPage() {
  const router = useRouter();
  const [emailData, setEmailData] = useState<EmailData | null>(null);
  const [spintaxEmails, setSpintaxEmails] = useState<SpintaxEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedEmails = localStorage.getItem('ceh_emails');
    const storedSpintax = localStorage.getItem('ceh_spintax');
    
    if (!storedEmails) {
      router.push('/');
      return;
    }
    
    const data = JSON.parse(storedEmails);
    setEmailData(data);

    if (storedSpintax) {
      setSpintaxEmails(JSON.parse(storedSpintax));
      setLoading(false);
    } else {
      generateSpintax(data);
    }
  }, [router]);

  const generateSpintax = async (data: EmailData) => {
    setLoading(true);
    
    const emails: SpintaxEmail[] = [];
    
    // Process Step 1 emails
    Object.entries(data.step1).forEach(([variant, email]) => {
      emails.push({
        variant,
        step: '1',
        original: email.raw,
        spintax: applySpintax(email.raw)
      });
    });
    
    // Process Step 2 emails
    Object.entries(data.step2).forEach(([variant, email]) => {
      emails.push({
        variant,
        step: '2',
        original: email.raw,
        spintax: applySpintax(email.raw)
      });
    });
    
    setSpintaxEmails(emails);
    localStorage.setItem('ceh_spintax', JSON.stringify(emails));
    setLoading(false);
  };

  const applySpintax = (email: string): string => {
    let result = email;
    
    // IMPORTANT: Do NOT spintax variables like {{first_name}}, {{firstline}}, etc.
    // Do NOT spintax CTAs
    
    // Greetings (3 options each)
    result = result.replace(/^Hi /gm, '{{RANDOM | Hi | Hey | Hello }} ');
    result = result.replace(/^Hey /gm, '{{RANDOM | Hey | Hi | Hello }} ');
    
    // Opening observation verbs (3 options)
    result = result.replace(/\bNoticed\b(?!\s*\{\{)/g, '{{RANDOM | Noticed | Saw | Just saw }}');
    result = result.replace(/\bSaw\b(?!\s*\{\{)/g, '{{RANDOM | Saw | Noticed | Just noticed }}');
    result = result.replace(/\bLove\b(?!\s*\{\{)/g, '{{RANDOM | Love | Really like | Appreciate }}');
    
    // Transitions (3 options)
    result = result.replace(/\bBut\b/g, '{{RANDOM | But | However | That said }}');
    result = result.replace(/Quick question:/gi, '{{RANDOM | Quick question: | Curious: | Question for you: }}');
    
    // Pain/frustration phrases (3 options)
    result = result.replace(/struggle with/g, '{{RANDOM | struggle with | deal with | are frustrated by }}');
    result = result.replace(/frustrated with/g, '{{RANDOM | frustrated with | dealing with | tired of }}');
    result = result.replace(/tired of/g, '{{RANDOM | tired of | frustrated by | dealing with }}');
    
    // Action phrases (3 options)
    result = result.replace(/We handle/g, '{{RANDOM | We handle | We take care of | We manage }}');
    result = result.replace(/We automate/g, '{{RANDOM | We automate | We streamline | We simplify }}');
    result = result.replace(/We solve this/g, '{{RANDOM | We solve this | We fix this | We eliminate this }}');
    result = result.replace(/We build/g, '{{RANDOM | We build | We create | We develop }}');
    
    // Result/outcome phrases (3 options)
    result = result.replace(/\bResult:/g, '{{RANDOM | Result: | Outcome: | Bottom line: }}');
    result = result.replace(/\bThis means/g, '{{RANDOM | This means | Result: | Outcome: }}');
    
    // Numbers/Results variations (3 options)
    result = result.replace(/20-40 qualified/g, '{{RANDOM | 20-40 qualified | 15-35 targeted | 25-50 vetted }}');
    result = result.replace(/within 30 days/g, '{{RANDOM | within 30 days | in 4 weeks | in the first month }}');
    result = result.replace(/within 60 days/g, '{{RANDOM | within 60 days | in 8 weeks | in two months }}');
    
    // Risk reversal (3 options)
    result = result.replace(/No results, no pay\./g, '{{RANDOM | No results, no pay. | Pay only for results. | Performance-based only. }}');
    result = result.replace(/No upfront cost/g, '{{RANDOM | No upfront cost | Zero upfront investment | No initial payment }}');
    result = result.replace(/trial basis only/g, '{{RANDOM | trial basis only | performance-based only | results-based only }}');
    result = result.replace(/Zero upfront investment/g, '{{RANDOM | Zero upfront investment | No upfront cost | No initial payment }}');
    
    // Delivery phrases (3 options)
    result = result.replace(/on autopilot/g, '{{RANDOM | on autopilot | automatically | without manual work }}');
    result = result.replace(/at scale/g, '{{RANDOM | at scale | efficiently | systematically }}');
    
    // Follow-up openers (3 options)
    result = result.replace(/Following up on/gi, '{{RANDOM | Following up on | Quick follow-up about | Circling back on }}');
    
    // Proof phrases (3 options) - but NOT touching variables
    result = result.replace(/companies see/gi, '{{RANDOM | Companies see | Teams achieve | Organizations report }}');
    result = result.replace(/practices see/gi, '{{RANDOM | Practices see | Clinics achieve | Teams report }}');
    
    // Challenge phrases (3 options)
    result = result.replace(/the challenge/g, '{{RANDOM | the challenge | the hard part | what\'s difficult }}');
    result = result.replace(/can't personally/g, '{{RANDOM | can\'t personally | don\'t have time to | struggle to }}');
    
    // Your competitors (3 options)
    result = result.replace(/Your competitors all use/g, '{{RANDOM | Your competitors all use | Most companies rely on | Everyone else uses }}');
    
    // Soft phrases (3 options)
    result = result.replace(/focus on relationships/g, '{{RANDOM | focus on relationships | focus on what matters | do what you do best }}');
    result = result.replace(/Just results/g, '{{RANDOM | Just results | Only outcomes | Pure performance }}');
    
    return result;
  };

  const handleCopyAll = async () => {
    let content = '=== SPINTAX EMAILS ===\n\n';
    content += 'Spintax Format: {{RANDOM | option1 | option2 | option3}}\n';
    content += 'The system randomly selects one option when sending.\n\n';
    
    // Step 1
    content += '=== STEP 1 - Initial Outreach ===\n\n';
    spintaxEmails.filter(e => e.step === '1').forEach(({ variant, spintax }) => {
      content += `--- Step 1 Variant ${variant} ---\n${spintax}\n\n`;
    });
    
    // Step 2
    content += '\n=== STEP 2 - Follow-ups ===\n\n';
    spintaxEmails.filter(e => e.step === '2').forEach(({ variant, spintax }) => {
      content += `--- Step 2 Variant ${variant} ---\n${spintax}\n\n`;
    });

    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    if (emailData) {
      localStorage.removeItem('ceh_spintax');
      generateSpintax(emailData);
    }
  };

  const handleDownload = () => {
    let content = 'CEH - Spintax Emails\n\n';
    content += 'Spintax Format: {{RANDOM | option1 | option2 | option3}}\n';
    content += 'The system randomly selects one option when sending.\n\n';
    
    spintaxEmails.forEach(({ variant, step, spintax }) => {
      content += `${'═'.repeat(50)}\n`;
      content += `Step ${step} Variant ${variant}\n`;
      content += `${'═'.repeat(50)}\n\n`;
      content += `${spintax}\n\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ceh-spintax.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrevious = () => {
    router.push('/prompts');
  };

  const handleGoHome = () => {
    // Clear all stored data
    localStorage.removeItem('ceh_emails');
    localStorage.removeItem('ceh_formData');
    localStorage.removeItem('ceh_prompts');
    localStorage.removeItem('ceh_spintax');
    router.push('/');
  };

  const calculateVariations = (spintax: string): number => {
    const matches = spintax.match(/\{\{RANDOM \|[^}]+\}\}/g);
    if (!matches) return 1;
    
    return matches.reduce((total, match) => {
      const options = match.split('|').length;
      return total * options;
    }, 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Generating spintax variations...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Spintax Emails</h1>
                <p className="text-xs text-slate-500">{spintaxEmails.length} emails with 3-option variations</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <nav className="flex items-center gap-4 mr-4">
                <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Generate
                </Link>
                <Link href="/edit" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Edit
                </Link>
              </nav>
              <button
                onClick={handleCopyAll}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium transition-colors"
              >
                {copied ? 'Copied!' : 'Copy All'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Info Banner */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <p className="text-sm text-slate-300 mb-2">
            <strong>Spintax Format:</strong> <code className="text-violet-400 bg-slate-900 px-1 rounded">{`{{RANDOM | option1 | option2 | option3}}`}</code>
          </p>
          <p className="text-xs text-slate-500">
            Each spintax block has 3 options. Variables like <code className="text-violet-400">{`{{first_name}}`}</code> and CTAs are preserved (not spintaxed).
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 pb-8">
        {/* Step 1 */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center text-sm">1</span>
            Step 1 - Initial Outreach
          </h2>
          <div className="space-y-4">
            {spintaxEmails.filter(e => e.step === '1').map(({ variant, spintax }) => (
              <div key={variant} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                <div className="px-6 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-violet-400">Step 1 Variant {variant}</h3>
                    <span className="text-xs text-slate-500 bg-slate-700 px-2 py-1 rounded">
                      {calculateVariations(spintax).toLocaleString()} variations
                    </span>
                  </div>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(spintax);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1000);
                    }}
                    className="text-xs text-slate-500 hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <div className="p-6">
                  <pre className="text-slate-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                    {spintax}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 2 */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm">2</span>
            Step 2 - Follow-ups
          </h2>
          <div className="space-y-4">
            {spintaxEmails.filter(e => e.step === '2').map(({ variant, spintax }) => (
              <div key={variant} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                <div className="px-6 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-indigo-400">Step 2 Variant {variant}</h3>
                    <span className="text-xs text-slate-500 bg-slate-700 px-2 py-1 rounded">
                      {calculateVariations(spintax).toLocaleString()} variations
                    </span>
                  </div>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(spintax);
                    }}
                    className="text-xs text-slate-500 hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <div className="p-6">
                  <pre className="text-slate-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                    {spintax}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-slate-700">
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {regenerating ? 'Regenerating...' : 'Regenerate'}
          </button>

          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            Download
          </button>

          <div className="flex gap-2 ml-auto">
            <button
              onClick={handlePrevious}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
            >
              ← Previous
            </button>
            <button
              onClick={handleGoHome}
              className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              Go To Home
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
