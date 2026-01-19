'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface VariablePrompt {
  variable: string;
  prompt: string;
}

interface EmailData {
  variables: string[];
  metadata: {
    style: string;
  };
}

export default function PromptsPage() {
  const router = useRouter();
  const [emailData, setEmailData] = useState<EmailData | null>(null);
  const [formData, setFormData] = useState<Record<string, string | number> | null>(null);
  const [prompts, setPrompts] = useState<VariablePrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedEmails = localStorage.getItem('ceh_emails');
    const storedFormData = localStorage.getItem('ceh_formData');
    const storedPrompts = localStorage.getItem('ceh_prompts');
    
    if (!storedEmails) {
      router.push('/');
      return;
    }
    
    const data = JSON.parse(storedEmails);
    setEmailData(data);
    
    if (storedFormData) {
      setFormData(JSON.parse(storedFormData));
    }

    if (storedPrompts) {
      setPrompts(JSON.parse(storedPrompts));
      setLoading(false);
    } else {
      generatePrompts(data.variables, JSON.parse(storedFormData || '{}'));
    }
  }, [router]);

  const generatePrompts = async (variables: string[], form: Record<string, string>) => {
    setLoading(true);
    
    const generatedPrompts: VariablePrompt[] = [];
    
    for (const variable of variables) {
      const prompt = buildPromptForVariable(variable, form);
      generatedPrompts.push({ variable, prompt });
    }
    
    setPrompts(generatedPrompts);
    localStorage.setItem('ceh_prompts', JSON.stringify(generatedPrompts));
    setLoading(false);
  };

  const buildPromptForVariable = (variable: string, form: Record<string, string>): string => {
    const prompts: Record<string, string> = {
      firstline: `I'm writing a cold email targeting a prospect at a company.

My client (${form.yourWebsite || '[Your Website]'}) ${form.whatYouDo || '[provides a service/solution]'}. ${form.whatYouPitch || ''}

I want the prospect to think "That's a good observation about my company" not "This is a generic template."

Your task is to write a short, natural observation or compliment about something specific you noticed on the TARGET PROSPECT's website. This should feel like you actually visited their site, noticed something specific, and are genuinely impressed or curious.

Research Steps:
1. Visit the target prospect's website homepage and key pages
2. Look for specific elements to reference:
   - Their mission, vision, or focus areas
   - Specific products, services, or features they offer
   - Recent news, achievements, or milestones
   - Their approach or methodology
   - Content they've published (blog posts, case studies, resources)
   - Unique positioning or messaging
   - Company culture or values
3. Choose something genuine and specific to compliment or observe

Tone Guidelines:
- Sound genuinely impressed or curious, not salesy
- Use their actual company name in the observation
- Reference something SPECIFIC you actually saw on their site
- Keep it conversational—like you're giving a genuine compliment
- Make it feel natural and authentic
- Sound like a human who did their research

ABSOLUTELY FORBIDDEN PHRASES:
- "I came across your profile"
- "I was impressed by your company"
- "I noticed you work at"
- "Your company caught my attention"
- "I've been following your work"
- "I hope this email finds you well"
- Any generic compliment that could apply to any company

REQUIRED: Use simple, observational language. Must reference something specific about their company. Should feel like a genuine compliment or observation, not a sales pitch opener.

Output Requirements:
- Use plain text only, no formatting
- Must be one conversational sentence (can be two short ones max)
- Must reference their actual company name
- Must reference something SPECIFIC about their business
- Should sound like: "Love [Company]'s focus on [specific thing]—that resonates." or "Saw [Company]'s approach to [specific thing]. Smart positioning."
- Keep it natural and genuinely complimentary in tone
- Total output must be under 15 words
- Make it feel like you actually visited their site

Input Variables:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

If insufficient information is available, make an educated guess based on their industry and company type. Look for common elements like their value proposition, target market, or unique approach.

Example 1:
Prospect Company Name: Poseidon
Prospect Website: useposeidon.com
Prospect Description: CRM and tools for wealth advisors
Expected Output: Love Poseidon's focus on "authentic relationships" for wealth advisors—that resonates.

Example 2:
Prospect Company Name: Stripe
Prospect Website: stripe.com
Prospect Description: Payment infrastructure for the internet
Expected Output: Stripe's developer-first approach to payments is refreshingly practical.

Example 3:
Prospect Company Name: Notion
Prospect Website: notion.so
Prospect Description: Connected workspace for teams
Expected Output: Saw Notion's "all-in-one workspace" positioning. Smart way to consolidate tools.

Example 4:
Prospect Company Name: Gong
Prospect Website: gong.io
Prospect Description: Revenue intelligence platform
Expected Output: Gong's approach to making sales conversations coachable is genuinely innovative.

Example 5:
Prospect Company Name: Royce Funds
Prospect Website: roycefunds.com
Prospect Description: Small-cap investment specialists
Expected Output: Noticed Royce's 50-year focus on small-cap investing. That dedication stands out.`,

      targettitle: `Your task is to identify the most appropriate job title or role category for the target prospect.

This will be used in cold emails in sentences like:
- "Most {{targettitle}} struggle with..."
- "We help {{targettitle}} achieve..."
- "Unlike other {{targettitle}}, you..."

Input Variables:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

Output Requirements:
- Single word or short phrase (1-3 words maximum)
- Lowercase, plural form
- Should fit naturally in the sentence patterns above
- Be specific enough to resonate but broad enough to be reusable

Examples by Industry:
- Wealth Management: "advisors" or "wealth advisors"
- SaaS Sales: "sales leaders" or "revenue leaders"
- Marketing: "marketers" or "marketing leaders"
- Startups: "founders" or "startup founders"
- Agencies: "agency owners" or "agency leaders"
- Finance: "CFOs" or "finance leaders"
- HR: "people leaders" or "HR leaders"
- Engineering: "engineering leaders" or "tech leaders"

FORBIDDEN:
- Full formal titles like "Vice President of Marketing"
- Overly generic terms like "professionals" or "executives" or "businesses"
- Anything longer than 3 words

Example Outputs:
Input: VP of Sales at a B2B SaaS company
Output: sales leaders

Input: Founder of a marketing agency
Output: agency owners

Input: Head of Distribution at an asset management firm
Output: distribution leaders

Input: CTO at a fintech startup
Output: engineering leaders`,

      howbulletpoints: `Your task is to create 3 compelling bullet points that explain how the sender's service/product works and the benefits it provides. These bullets will be used in cold emails.

Sender Context:
What We Do: ${form.whatYouDo || '[Service/Solution]'}
What We're Pitching: ${form.whatYouPitch || '[Offer]'}

Input Variables (for customization):
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

Output Requirements:
- Exactly 3 bullet points
- Each bullet: 5-15 words maximum
- Start each with a bullet symbol: •
- Focus on outcomes and benefits, not features
- Use specific numbers when possible
- Make them scannable and punchy
- Should flow logically (capability → benefit → proof/result)

Structure to Follow:
• [Capability/What we do] → action-oriented
• [Benefit/What you get] → outcome-focused  
• [Result/Proof point] → specific metric or guarantee

FORBIDDEN:
- Generic phrases like "world-class service" or "best-in-class"
- Jargon like "leverage," "synergy," "optimize"
- Vague claims without specifics
- More than 3 bullets
- Bullets longer than 15 words

Example 1 (Cold Email Service):
• Auto-identify prospects showing buying signals
• Personalize outreach at scale without losing authenticity
• 20-40 qualified leads monthly within 30 days

Example 2 (SEO Service):
• Full technical audit with prioritized fix list
• 20 high-authority backlinks built monthly
• Page 1 rankings for intent keywords in 90 days

Example 3 (Sales Training):
• Live coaching on real prospect calls
• Custom playbooks for your specific market
• Reps booking 2x more meetings within 60 days

Example 4 (AI Documentation Tool):
• Voice dictation completes notes in minutes
• Integrates with your existing systems seamlessly
• Teams save 1-2 hours daily on documentation`,

      signals: `Your task is to identify 2-4 unconventional data signals or triggers that can be used to find and qualify prospects. These signals help identify prospects that competitors miss because they're not using standard data sources.

Sender Context:
What We Do: ${form.whatYouDo || '[Service/Solution]'}
Who We Typically Serve: Based on the target prospect's profile

Input Variables:
Company Description: {{description}}
Target Industry: {{industry}}
Job Title: {{title}}

Output Requirements:
- 2-4 signals separated by commas
- Each signal: 2-5 words
- Should feel like insider knowledge
- Focus on signals that indicate buying intent or need
- Avoid obvious signals everyone uses (like "company growth" or "new funding")

Categories of Unconventional Signals:
1. Life/Business Events: acquisitions, leadership changes, office moves, rebrand
2. Technology Signals: tech stack changes, new tool adoption, integration needs
3. Behavioral Signals: hiring patterns, content consumption, event attendance
4. Competitive Signals: competitor mentions, market positioning changes
5. Regulatory/Compliance: new requirements, audit triggers, policy changes
6. Financial Signals: budget cycles, fiscal year timing, spending patterns

Example Outputs by Industry:

Wealth Advisors:
recent life insurance changes, property transactions, business exits, estate planning triggers

SaaS Companies:
new engineering hires, tech stack changes, G2 review activity, competitor evaluations

Marketing Agencies:
client churn signals, team expansion, RFP submissions, rebrand announcements

Healthcare/Clinics:
new location openings, EMR transitions, staff turnover patterns, compliance deadlines

Financial Services:
regulatory filing changes, M&A activity, executive transitions, product launches

FORBIDDEN:
- Generic signals like "company growth" or "revenue increase"
- Signals requiring insider information
- More than 4 signals
- Vague terms like "business changes"`,

      targetquestion: `Your task is to craft a thought-provoking question that challenges the prospect's current approach. This question should make them pause and think "Hmm, good question—I'm not sure we're handling that well."

Sender Context:
What We Do: ${form.whatYouDo || '[Service/Solution]'}
What Problems We Solve: Based on typical pain points for this prospect type

Input Variables:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

Output Requirements:
- Single question only
- 10-20 words
- Should make them think about a gap in their current process
- Focus on outcomes they care about, not your solution
- Phrase it as genuine curiosity, not accusation
- Should be specific to their role/industry

Question Frameworks That Work:
1. "How are you [doing X] before [Y happens]?"
2. "What happens when [common scenario]?"
3. "How do you know which [prospects/customers] will [desired outcome]?"
4. "What's your process for [gap in typical workflow]?"

FORBIDDEN:
- Yes/No questions they can easily dismiss
- Accusatory tone ("Why aren't you...")
- Generic questions ("Are you happy with your results?")
- Multiple questions in one
- Questions about your product ("Have you heard of...")
- Rhetorical questions

Example Outputs:

For Sales Tools:
how are you identifying which prospects will close before investing hours researching them?

For Marketing Services:
what happens to the 90% of leads who aren't ready to buy today?

For HR/Recruiting:
how do you know which candidates will actually succeed before you hire them?

For Financial Services:
what's your process for identifying which advisors will replicate your top performers' results?

For Customer Success:
how are you spotting churn risk before customers start looking at competitors?

For Sales Enablement:
what happens between someone clicking "Request Demo" and actually talking to sales?`,

      CTAoffer: `Your task is to create a soft, curiosity-based call-to-action question for the end of a very short cold email. This CTA should invite conversation without being pushy or salesy.

Sender Context:
What We Do: ${form.whatYouDo || '[Service/Solution]'}
What We're Pitching: ${form.whatYouPitch || '[Offer]'}

Input Variables:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

Output Requirements:
- Single question WITHOUT the question mark (it will be added)
- 8-15 words
- Should invite curiosity, not commitment
- Start with "Wondering if" or "Curious" or similar soft opener
- Focus on exploring, not selling
- Should be easy for them to respond to

Soft CTA Frameworks:
1. "Wondering if [topic] plays a role in your [area] strategy"
2. "Curious if [approach] is something you've explored for [goal]"
3. "Wondering how you're currently handling [process]"
4. "Curious if [capability] is on your radar for [timeframe]"

FORBIDDEN:
- Pushy CTAs like "Can we schedule a call?"
- "Would you be interested in..."
- "Can I send you more information?"
- Multiple CTAs
- Anything requiring commitment
- Generic CTAs like "interested in learning more?"
- Ending with a question mark (it gets added automatically)

Example Outputs:

For AI/Automation:
Wondering if AI-powered prospecting is on your radar for next quarter

For Sales Tools:
Curious how you're currently handling the gap between website interest and sales conversations

For Marketing Services:
Wondering if automated outreach plays a role in your lead gen strategy

For HR Tech:
Curious if predictive hiring is something you've explored for reducing mis-hires

For Customer Success:
Wondering if proactive churn prevention is part of your retention strategy

For Financial Services:
Curious if mobile messaging plays a role in your prospect connection strategy`
    };

    return prompts[variable] || `# Prompt for {{${variable}}}

Your task is to generate content for the {{${variable}}} variable based on the prospect's information.

Input Variables:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

Sender Context:
What We Do: ${form.whatYouDo || 'Not specified'}
What We're Pitching: ${form.whatYouPitch || 'Not specified'}

Output Requirements:
- Generate appropriate content for this variable
- Keep it concise and relevant
- Match the conversational tone of cold emails
- Be specific, not generic
- Avoid jargon and buzzwords`;
  };

  const handleCopyAll = async () => {
    let content = '=== VARIABLE PROMPTS ===\n\n';
    
    prompts.forEach(({ variable, prompt }) => {
      content += `${'='.repeat(60)}\n`;
      content += `VARIABLE: {{${variable}}}\n`;
      content += `${'='.repeat(60)}\n\n`;
      content += `${prompt}\n\n\n`;
    });

    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    if (emailData && formData) {
      localStorage.removeItem('ceh_prompts');
      generatePrompts(emailData.variables, formData as Record<string, string>);
    }
  };

  const handleDownload = () => {
    let content = 'CEH - Variable Prompts\n\n';
    
    prompts.forEach(({ variable, prompt }) => {
      content += `${'═'.repeat(60)}\n`;
      content += `VARIABLE: {{${variable}}}\n`;
      content += `${'═'.repeat(60)}\n\n`;
      content += `${prompt}\n\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ceh-prompts.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrevious = () => {
    router.push('/success');
  };

  const handleNext = () => {
    router.push('/spintax');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Generating prompts for variables...</p>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Variable Prompts</h1>
                <p className="text-xs text-slate-500">{prompts.length} prompts generated</p>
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

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <p className="text-slate-400">
            Use these prompts with AI tools (like ChatGPT or Claude) to generate personalized data for each variable. 
            Replace the input variables with actual prospect information.
          </p>
        </div>

        <div className="space-y-6">
          {prompts.map(({ variable, prompt }) => (
            <div key={variable} className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
              <div className="px-6 py-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                <code className="text-violet-400 font-mono text-lg">{`{{${variable}}}`}</code>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(prompt);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1000);
                  }}
                  className="text-xs text-slate-500 hover:text-white transition-colors"
                >
                  Copy Prompt
                </button>
              </div>
              <div className="p-6 max-h-96 overflow-y-auto">
                <pre className="text-slate-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {prompt}
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-8 border-t border-slate-700 mt-8">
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
              onClick={handleNext}
              className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
