import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Copy,
  Check,
  RotateCcw,
  HelpCircle,
  CheckCircle2,
  XCircle,
  BookOpen
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiService } from '../../src/services/ai/aiService';
import { ChatMessage } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { MarkdownText } from '../components/ui/MarkdownText';

export const AiTutorView: React.FC = () => {
  const { chatMessages, addChatMessage, clearChatHistory, userProfile, roadmap } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string>('General Study');

  // Quiz state: stores user answers per question id { [qId]: selectedIndex }
  const [userQuizAnswers, setUserQuizAnswers] = useState<Record<string, number>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  const createId = (prefix: string) => `${prefix}-${++idCounterRef.current}`;

  // Extract topics list for topic context selector
  const topicsList = roadmap.phases.flatMap(p => p.topics);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isTyping]);

  const defaultSuggestedPrompts = [
    'Explain this simply',
    'Give me an example',
    'Quiz me',
    'Give me a practice problem',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: createId('msg'),
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    addChatMessage(userMsg);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const response = await aiService.askTutor({
        question: query,
        contextTopic: selectedTopic,
        userLevel: userProfile.currentLevel,
        primaryGoal: userProfile.primaryGoal,
        history: chatMessages,
      });

      if (response.success && response.data) {
        const aiMsg: ChatMessage = {
          id: createId('msg-ai'),
          sender: 'assistant',
          text: response.data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          codeSnippet: response.data.codeSnippet,
          suggestedPrompts: response.data.suggestedPrompts,
          quiz: response.data.quiz,
        };
        addChatMessage(aiMsg);
      } else {
        throw new Error('No answer');
      }
    } catch {
      const fallbackMsg: ChatMessage = {
        id: createId('msg-err'),
        sender: 'assistant',
        text: "I'm having trouble retrieving an answer right now. Please try asking again in a moment.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedPrompts: defaultSuggestedPrompts,
      };
      addChatMessage(fallbackMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyCode = async (code: string, id: string) => {
    setCopyError(null);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('Clipboard copy was rejected');
      }

      setCopiedCodeId(id);
      setTimeout(() => setCopiedCodeId(null), 2000);
    } catch {
      setCopyError('Could not copy this code. Please select it manually.');
    }
  };

  const handleSelectQuizAnswer = (questionId: string, optionIndex: number) => {
    setUserQuizAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  // Get suggested prompts from the latest assistant message, or fallback
  const lastAiMessage = [...chatMessages].reverse().find(m => m.sender === 'assistant');
  const activeSuggestedPrompts = lastAiMessage?.suggestedPrompts || defaultSuggestedPrompts;

  return (
    <div className="flex flex-col h-[calc(100vh-65px)] md:h-screen bg-slate-50 dark:bg-slate-950">
      {/* ========================================================= */}
      {/* TUTOR TOPBAR */}
      {/* ========================================================= */}
      <div className="p-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-violet-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Your AI Study Buddy
              </h1>
              <Badge variant="purple" size="sm">
                Active Tutor
              </Badge>
            </div>
            <p className="text-xs text-slate-400">
              Calibrated for <span className="font-semibold text-slate-600 dark:text-slate-300">{userProfile.currentLevel}</span> level • Ready to simplify any topic
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Topic Selector */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <span>Context:</span>
            <select
              value={selectedTopic}
              onChange={e => setSelectedTopic(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
            >
              <option value="General Study">General Study</option>
              {topicsList.map(t => (
                <option key={t.id} value={t.title}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={clearChatHistory}
            title="Reset Chat"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CHAT MESSAGES STREAM */}
      {/* ========================================================= */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 max-w-4xl mx-auto w-full">
        {chatMessages.map(msg => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 animate-in fade-in duration-200 ${
                isUser ? 'justify-end' : 'justify-start'
              }`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] sm:max-w-[78%] space-y-3`}>
                <div
                  className={`p-4 sm:p-5 rounded-3xl shadow-sm text-sm leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-sm ml-auto'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800/80 rounded-tl-sm'
                  }`}
                >
                  {/* Message Text with simple markdown-like paragraph rendering */}
                  <MarkdownText text={msg.text} />

                  {/* Code Snippet Block */}
                  {msg.codeSnippet && (
                    <div className="mt-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100">
                      <div className="flex items-center justify-between px-4 py-2 bg-slate-950/80 border-b border-slate-800 text-xs font-mono text-slate-400">
                        <span>{msg.codeSnippet.language}</span>
                        <button
                          onClick={() => handleCopyCode(msg.codeSnippet!.code, msg.id)}
                          className="flex items-center gap-1 hover:text-slate-200 transition-colors"
                        >
                          {copiedCodeId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy code</span>
                            </>
                          )}

                          {copyError && (
                            <div className="mt-3 text-xs text-rose-500 font-semibold">
                              {copyError}
                            </div>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 text-xs font-mono overflow-x-auto text-emerald-400 dark:text-emerald-300 leading-relaxed">
                        <code>{msg.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {/* Interactive Quiz Mode Widget */}
                  {msg.quiz && (
                    <div className="mt-4 p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80 space-y-4">
                      <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider">
                        <HelpCircle className="w-4 h-4" />
                        <span>Quick Concept Check: {msg.quiz.topic}</span>
                      </div>

                      <div className="space-y-4">
                        {msg.quiz.questions.map((q, qIndex) => {
                          const selected = userQuizAnswers[q.id];
                          const hasAnswered = selected !== undefined;
                          const isCorrect = selected === q.correctIndex;

                          return (
                            <div
                              key={q.id}
                              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                            >
                              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {qIndex + 1}. {q.question}
                              </div>

                              <div className="space-y-1.5">
                                {q.options.map((opt, optIndex) => {
                                  const isOptionSelected = selected === optIndex;
                                  const isThisCorrect = optIndex === q.correctIndex;

                                  let optStyles =
                                    'border-slate-200 dark:border-slate-800 hover:border-indigo-300 text-slate-700 dark:text-slate-300';

                                  if (hasAnswered) {
                                    if (isThisCorrect) {
                                      optStyles =
                                        'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-medium';
                                    } else if (isOptionSelected) {
                                      optStyles =
                                        'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                                    } else {
                                      optStyles = 'opacity-50 border-slate-200 dark:border-slate-800';
                                    }
                                  }

                                  return (
                                    <button
                                      key={optIndex}
                                      disabled={hasAnswered}
                                      onClick={() => handleSelectQuizAnswer(q.id, optIndex)}
                                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${optStyles}`}
                                    >
                                      <span>{opt}</span>
                                      {hasAnswered && (
                                        <span>
                                          {isThisCorrect ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                          ) : isOptionSelected ? (
                                            <XCircle className="w-4 h-4 text-rose-500" />
                                          ) : null}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {hasAnswered && (
                                <div
                                  className={`p-2.5 rounded-xl text-xs ${
                                    isCorrect
                                      ? 'bg-emerald-100/60 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                                      : 'bg-amber-100/60 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                                  }`}
                                >
                                  <span className="font-bold">
                                    {isCorrect ? 'Correct! 🎉 ' : 'Explanation: '}
                                  </span>
                                  <span>{q.explanation}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div
                    className={`text-[10px] mt-2 font-medium ${
                      isUser ? 'text-indigo-200 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* AI Typing Indicator */}
        {isTyping && (
          <div className="flex gap-3 items-center animate-in fade-in">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-bounce" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ========================================================= */}
      {/* BOTTOM INPUT & PROMPT SUGGESTIONS */}
      {/* ========================================================= */}
      <div className="p-4 sm:p-6 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Suggested Prompts Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              Try:
            </span>
            {activeSuggestedPrompts.map(prompt => (
              <button
                key={prompt}
                onClick={() => handleSendMessage(prompt)}
                className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 font-medium hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Text Input Form */}
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={`Ask anything about ${selectedTopic}...`}
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/80 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!input.trim() || isTyping}
              icon={<Send className="w-4 h-4" />}
            >
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
