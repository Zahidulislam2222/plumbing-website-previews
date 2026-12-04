import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, CheckCircle2, RotateCcw, User, Clock, AlertCircle } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, SITE, t } from '../config/page.ts';
import { buildRequestMessage, cleanInput } from '../lib/message';
import { MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

const copy = CONTENT.quote;
const MAX_LENGTH = SITE.limits.messageFieldMaxLength;
const URGENCY_STYLE = {
  urgent: { icon: AlertCircle, className: 'border-red-500/40 text-red-300' },
  soon: { icon: Clock, className: 'border-amber-500/40 text-amber-300' },
  later: { icon: CheckCircle2, className: 'border-emerald-500/40 text-emerald-300' },
} as const;

interface ChatMessage {
  id: number;
  sender: 'page' | 'visitor';
  text: string;
}

type Step = 'problem' | 'location' | 'urgency' | 'name' | 'done';

/**
 * Scripted message builder (not AI, not a live chat). It asks four questions and writes a
 * message the visitor sends to the business by WhatsApp or text. Nothing leaves the page
 * until the visitor taps send, and nothing is stored.
 */
export const MessageBuilder: React.FC = () => {
  const [step, setStep] = useState<Step>('problem');
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, sender: 'page', text: copy.prompts.problem }]);
  const [problem, setProblem] = useState('');
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState('');
  const [name, setName] = useState('');
  const nextId = useRef(1);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Scroll the chat box (not the page) to its newest message. scrollIntoView would also
  // scroll the window, which jumped every visitor down to this section on load.
  useEffect(() => {
    const box = chatScrollRef.current;
    if (box && messages.length > 0) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const advance = (answer: string, next: Step, prompt: string) => {
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, sender: 'visitor', text: answer },
      { id: nextId.current++, sender: 'page', text: prompt },
    ]);
    setStep(next);
  };

  const chooseProblem = (value: string) => {
    setProblem(value);
    advance(value, 'location', copy.prompts.location);
  };

  const chooseLocation = (value: string) => {
    const clean = cleanInput(value, MAX_LENGTH);
    if (!clean) return;
    setLocation(clean);
    advance(clean, 'urgency', copy.prompts.urgency);
  };

  const chooseUrgency = (value: string) => {
    setUrgency(value);
    advance(value, 'name', t(copy.prompts.name));
  };

  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cleanInput(name, MAX_LENGTH);
    if (!clean) return;
    setName(clean);
    advance(clean, 'done', copy.prompts.done);
  };

  const reset = () => {
    setStep('problem');
    setProblem('');
    setLocation('');
    setUrgency('');
    setName('');
    setMessages([{ id: nextId.current++, sender: 'page', text: copy.prompts.problem }]);
  };

  const finalMessage = buildRequestMessage(copy.messageLines, BUSINESS_CONFIG.vars, {
    problem,
    location,
    urgency,
    customer: name,
  });
  const sendLabel = BUSINESS_CONFIG.channel === 'whatsapp' ? copy.sendWhatsapp : t(copy.sendSms);

  return (
    <section id="quote-assistant" className="py-24 relative overflow-hidden bg-navy-deep">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-cyan-600/10 rounded-full blur-[150px] pointer-events-none" aria-hidden="true" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
            <MessageSquare className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>
          <p className="text-slate-300 text-base max-w-xl mx-auto">{t(copy.intro)}</p>
        </div>

        <div className="glass-card rounded-3xl border border-cyan-500/30 shadow-2xl overflow-hidden flex flex-col h-[600px] bg-slate-900/95">
          <div className="p-4 sm:px-6 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-aqua flex items-center justify-center text-slate-950" aria-hidden="true">
                <MessageSquare className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <div className="font-heading font-black text-white text-sm sm:text-base">{copy.title}</div>
                <div className="text-xs text-slate-300">{copy.note}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="text-xs text-slate-300 hover:text-cyan-300 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.startOver}</span>
            </button>
          </div>

          <div ref={chatScrollRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4" role="log" aria-live="polite" tabIndex={0} aria-label={copy.title}>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'visitor' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'visitor'
                      ? 'bg-gradient-to-r from-cyan-700 to-ocean text-white rounded-tr-none shadow-md'
                      : 'bg-slate-800/90 text-slate-100 rounded-tl-none border border-slate-700/60 shadow-md'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-5 bg-slate-950/90 border-t border-slate-800">
            {step === 'problem' && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">{copy.labels.problem}</legend>
                <div className="flex flex-wrap gap-2">
                  {copy.problems.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => chooseProblem(opt)}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 hover:bg-slate-800 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-sm"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 'location' && (
              <fieldset className="space-y-3">
                <legend className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">{copy.labels.location}</legend>
                {BUSINESS_CONFIG.areas.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {BUSINESS_CONFIG.areas.slice(0, 6).map((a) => (
                      <button
                        type="button"
                        key={a.slug}
                        onClick={() => chooseLocation(a.name)}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    chooseLocation(location);
                  }}
                  className="flex gap-2"
                >
                  <label htmlFor="message-location" className="sr-only">{copy.labels.location}</label>
                  <input
                    id="message-location"
                    type="text"
                    value={location}
                    maxLength={MAX_LENGTH}
                    autoComplete="address-level2"
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={BUSINESS_CONFIG.areas.length ? copy.locationPlaceholderWithAreas : copy.locationPlaceholder}
                    className="flex-1 min-w-0 bg-slate-900 border border-slate-600 focus:border-cyan-400 rounded-xl px-4 py-2 text-sm text-white placeholder-slate-400"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-aqua hover:bg-cyan-300 text-slate-950 font-bold text-sm shadow-md">
                    {copy.confirm}
                  </button>
                </form>
              </fieldset>
            )}

            {step === 'urgency' && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">{copy.labels.urgency}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {copy.urgency.map((lvl) => {
                    const style = URGENCY_STYLE[lvl.tone as keyof typeof URGENCY_STYLE];
                    const Icon = style.icon;
                    return (
                      <button
                        type="button"
                        key={lvl.label}
                        onClick={() => chooseUrgency(lvl.label)}
                        className={`p-3 rounded-xl bg-slate-900 border hover:bg-slate-800 text-left transition-all ${style.className}`}
                      >
                        <span className="font-heading font-black text-sm text-white flex items-center gap-1.5">
                          <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                          <span>{lvl.label}</span>
                        </span>
                        <span className="block text-[11px] text-slate-300 mt-0.5">{lvl.description}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 'name' && (
              <form onSubmit={submitName} className="space-y-3">
                <label htmlFor="message-name" className="block text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  {copy.labels.name}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
                    <input
                      id="message-name"
                      type="text"
                      required
                      value={name}
                      maxLength={MAX_LENGTH}
                      autoComplete="name"
                      onChange={(e) => setName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-600 focus:border-cyan-400 rounded-xl text-sm text-white placeholder-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-aqua text-slate-950 font-heading font-black text-sm shadow-md hover:brightness-110 transition-all flex items-center gap-1.5"
                  >
                    <span>{copy.next}</span>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {step === 'done' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300">
                  <div className="text-cyan-300 font-bold mb-1">{copy.labels.summary}</div>
                  <dl className="space-y-1">
                    {(
                      [
                        [copy.summaryFields.problem, problem],
                        [copy.summaryFields.location, location],
                        [copy.summaryFields.urgency, urgency],
                        [copy.summaryFields.name, name],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-3">
                        <dt className="text-slate-400">{label}:</dt>
                        <dd className="font-semibold text-white text-right break-words min-w-0">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <MessageLink
                  text={finalMessage}
                  className={`shine-sweep w-full py-4 rounded-2xl font-heading font-black text-base flex items-center justify-center gap-2.5 shadow-xl transition-transform active:scale-95 ${MESSAGE_BUTTON_CLASS}`}
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                  <span>{sendLabel}</span>
                </MessageLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
