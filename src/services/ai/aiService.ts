import {
  GeneratePlanParams,
  BreakdownParams,
  AskTutorParams,
  QuizParams,
  AIResponse,
  TutorResponseData,
} from './types';
import { Roadmap, Task, QuizQuestion, RoadmapPhase, Topic } from '../../types';
import { PROMPTS } from './prompts';

class AIService {
  private getProvider(): 'gemini' | 'openai' | 'none' {
    try {
      const storedProfile = localStorage.getItem('focusflow_user_profile');
      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        if (parsed.aiProvider === 'gemini' || parsed.aiProvider === 'openai') {
          return parsed.aiProvider;
        }
      }
    } catch {
      return 'none';
    }

    return 'none';
  }

  private async fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 20000): Promise<Response> {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      window.clearTimeout(timeout);
    }
  }

  private async callAIProxy(
    provider: 'gemini' | 'openai',
    systemPrompt: string,
    userPrompt: string
  ): Promise<string> {
    const proxyUrl = import.meta.env.VITE_AI_PROXY_URL || '/api/ai';
    const response = await this.fetchWithTimeout(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        systemPrompt,
        userPrompt,
      }),
    });

    if (!response.ok) {
      let errorMessage = `AI proxy error: ${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json() as { error?: string };
        if (errorData.error) errorMessage = errorData.error;
      } catch {
        // Keep the HTTP error message.
      }
      throw new Error(errorMessage);
    }

    const data = await response.json() as { text?: string };
    if (!data.text) throw new Error('AI proxy returned an empty response');
    return data.text;
  }

  // ==========================================
  // GENERATE STUDY PLAN
  // ==========================================
  async generateStudyPlan(params: GeneratePlanParams): Promise<AIResponse<Roadmap>> {
    const provider = this.getProvider();

    if (provider !== 'none') {
      try {
        const rawJson = await this.callAIProxy(
          provider,
          PROMPTS.SYSTEM_STUDY_PLAN,
          PROMPTS.BUILD_STUDY_PLAN_USER_PROMPT(params)
        );

        const parsed = JSON.parse(rawJson);
        const roadmap = this.normalizeRoadmap(parsed, params);
        return { success: true, data: roadmap, isMockFallback: false };
      } catch (err) {
        console.warn('Real AI API call failed or timed out. Falling back to adaptive generative engine:', err);
      }
    }

    // High quality contextual generative fallback engine
    const simulatedRoadmap = this.synthesizeRoadmap(params);
    // Add realistic delay for realistic UX animation
    await new Promise(res => setTimeout(res, 800));
    return { success: true, data: simulatedRoadmap, isMockFallback: true };
  }

  // ==========================================
  // BREAK DOWN TOPIC INTO MICRO-TASKS
  // ==========================================
  async breakDownTopic(params: BreakdownParams): Promise<AIResponse<{ topicTitle: string; tasks: Task[] }>> {
    const provider = this.getProvider();

    if (provider !== 'none') {
      try {
        const rawJson = await this.callAIProxy(
          provider,
          PROMPTS.SYSTEM_BREAKDOWN,
          PROMPTS.BUILD_BREAKDOWN_PROMPT(params)
        );

        const parsed = JSON.parse(rawJson);
        const tasks: Task[] = (parsed.steps || []).map((s: { title: string; category?: string; durationMinutes?: number }, idx: number) => ({
          id: `breakdown-${Date.now()}-${idx}`,
          topicId: 'breakdown-topic',
          title: s.title,
          category: (['learning', 'practice', 'revision', 'quiz'].includes(s.category || '') ? s.category : 'practice') as Task['category'],
          durationMinutes: s.durationMinutes || 25,
          completed: false,
          isToday: true,
          stepNumber: idx + 1,
        }));

        return { success: true, data: { topicTitle: params.topicTitle, tasks }, isMockFallback: false };
      } catch (err) {
        console.warn('AI Breakdown API failed, using adaptive generator:', err);
      }
    }

    const tasks = this.synthesizeTaskBreakdown(params.topicTitle, params.userLevel);
    await new Promise(res => setTimeout(res, 600));
    return { success: true, data: { topicTitle: params.topicTitle, tasks }, isMockFallback: true };
  }

  // ==========================================
  // ASK TUTOR
  // ==========================================
  async askTutor(params: AskTutorParams): Promise<AIResponse<TutorResponseData>> {
    const provider = this.getProvider();

    if (provider !== 'none') {
      try {
        const system = PROMPTS.SYSTEM_TUTOR(params.userLevel, params.primaryGoal);
        const userPrompt = PROMPTS.BUILD_TUTOR_PROMPT(params);
        const rawJson = await this.callAIProxy(provider, system, userPrompt);

        const parsed = JSON.parse(rawJson);
        return {
          success: true,
          data: {
            text: parsed.text || "Here is what you need to know...",
            codeSnippet: parsed.codeSnippet || undefined,
            suggestedPrompts: parsed.suggestedPrompts || ["Explain this further", "Give me a practice problem"],
            quiz: parsed.quiz || undefined,
          },
          isMockFallback: false,
        };
      } catch (err) {
        console.warn('AI Tutor API call failed, using adaptive generator:', err);
      }
    }

    const reply = this.synthesizeTutorResponse(params.question, params.contextTopic || '', params.userLevel);
    await new Promise(res => setTimeout(res, 700));
    return { success: true, data: reply, isMockFallback: true };
  }

  // ==========================================
  // GENERATE QUIZ
  // ==========================================
  async generateQuiz(params: QuizParams): Promise<AIResponse<QuizQuestion[]>> {
    const quiz = this.synthesizeQuiz(params.topicTitle);
    await new Promise(res => setTimeout(res, 400));
    return { success: true, data: quiz, isMockFallback: true };
  }

  // --- Normalizer ---
  private normalizeRoadmap(parsed: { title?: string; phases?: any[] }, params: GeneratePlanParams): Roadmap {
    const phases: RoadmapPhase[] = (parsed.phases || []).map((p: any, pIdx: number) => {
      const phaseId = `phase-${pIdx + 1}`;
      const topics: Topic[] = (p.topics || []).map((t: any, tIdx: number) => {
        const topicId = `topic-${pIdx + 1}-${tIdx + 1}`;
        const tasks: Task[] = (t.tasks || []).map((tsk: any, kIdx: number) => ({
          id: `task-${pIdx + 1}-${tIdx + 1}-${kIdx + 1}`,
          topicId,
          title: tsk.title,
          category: tsk.category || 'learning',
          durationMinutes: tsk.durationMinutes || 30,
          completed: false,
          isToday: pIdx === 0 && tIdx === 0 && kIdx === 0, // First task ready for today
          stepNumber: kIdx + 1,
        }));

        return {
          id: topicId,
          phaseId,
          title: t.title,
          description: t.description || 'Master key principles and applications.',
          order: tIdx + 1,
          status: pIdx === 0 && tIdx === 0 ? 'in_progress' : pIdx === 0 ? 'upcoming' : 'locked',
          progress: 0,
          estimatedHours: t.estimatedHours || 8,
          tasks,
          skillsGained: t.skillsGained || [t.title],
        };
      });

      return {
        id: phaseId,
        title: p.title || `Phase ${pIdx + 1}`,
        duration: p.duration || '2 weeks',
        topics,
      };
    });

    return {
      id: `roadmap-${Date.now()}`,
      title: parsed.title || `${params.goal} Roadmap`,
      goal: params.goal,
      level: params.level,
      dailyHours: params.dailyHours,
      deadline: params.deadline,
      goalType: params.goalType,
      phases,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // --- Context-Aware Generative Fallback for Roadmaps ---
  private synthesizeRoadmap(params: GeneratePlanParams): Roadmap {
    const goalLower = params.goal.toLowerCase();
    const isWeb = goalLower.includes('web') || goalLower.includes('react') || goalLower.includes('frontend') || goalLower.includes('fullstack') || goalLower.includes('javascript');
    const isPythonML = goalLower.includes('python') || goalLower.includes('ml') || goalLower.includes('ai') || goalLower.includes('machine learning') || goalLower.includes('data science');
    const deadlineTime = new Date(params.deadline).getTime();
    const deadlineDays = Number.isFinite(deadlineTime)
      ? Math.max(1, Math.ceil((deadlineTime - Date.now()) / 86_400_000))
      : 90;
    const paceLabel = deadlineDays <= 45 ? 'Accelerated' : deadlineDays >= 180 ? 'Extended' : 'Balanced';
    const levelDurationFactor =
      params.level === 'Beginner' ? 0.75 : params.level === 'Advanced' ? 1.15 : 1;
    const taskDuration = Math.min(
      60,
      Math.max(15, Math.round(params.dailyHours * 30 * levelDurationFactor))
    );

    let phasesData: { title: string; duration: string; topics: { title: string; desc: string; hours: number; tasks: string[]; skills: string[] }[] }[];

    if (isWeb) {
      phasesData = [
        {
          title: 'Phase 1 — Modern Frontend Fundamentals',
          duration: '3 weeks',
          topics: [
            {
              title: 'Modern JavaScript (ES6+) & DOM',
              desc: 'Closures, async/await, fetch API, array methods and event delegation.',
              hours: 12,
              tasks: ['Master Promises and Async/Await', 'DOM Manipulation and event bubbling', 'ES6 array methods: map, filter, reduce'],
              skills: ['Async JS', 'DOM API', 'ES6 Modules']
            },
            {
              title: 'TypeScript Core & Tooling',
              desc: 'Interfaces, Generics, Union types, Vite bundler configuration.',
              hours: 10,
              tasks: ['TypeScript basic types & interfaces', 'Generics and utility types', 'Vite & TS project setup'],
              skills: ['TypeScript', 'Static Typing', 'Build Tools']
            },
            {
              title: 'React Fundamentals & Component Architecture',
              desc: 'JSX, Props, useState, useEffect, conditional rendering and lists.',
              hours: 14,
              tasks: ['State and Lifecycle in React', 'Custom Hooks patterns', 'Controlled form components'],
              skills: ['React Hooks', 'Component Design']
            },
          ]
        },
        {
          title: 'Phase 2 — State Management & Backend Integration',
          duration: '4 weeks',
          topics: [
            {
              title: 'Global State & Data Fetching',
              desc: 'Context API, Zustand/Redux Toolkit, TanStack Query cache patterns.',
              hours: 16,
              tasks: ['State lifting and Context API', 'TanStack Query for server state', 'Optimistic UI updates'],
              skills: ['State Architecture', 'Caching', 'Error Handling']
            },
            {
              title: 'REST APIs & Node.js/Express Backend',
              desc: 'Routes, controllers, middleware, JWT authentication, CORS.',
              hours: 18,
              tasks: ['Design RESTful endpoints', 'JWT Auth and secure cookies', 'Middleware error pipelines'],
              skills: ['REST APIs', 'Express.js', 'Authentication']
            },
            {
              title: 'Databases: PostgreSQL & Prisma ORM',
              desc: 'Relational schemas, migrations, relations, indexing, transactions.',
              hours: 15,
              tasks: ['Relational schema design', 'Prisma CRUD and relations', 'Database query optimization'],
              skills: ['SQL', 'Prisma', 'Data Modeling']
            },
          ]
        },
        {
          title: 'Phase 3 — Full Stack Architecture & Production',
          duration: '5 weeks',
          topics: [
            {
              title: 'Next.js & Server Components',
              desc: 'App router, Server Actions, SSR vs CSR, SEO optimizations.',
              hours: 20,
              tasks: ['Next.js App Router fundamentals', 'Server actions with mutation', 'Dynamic metadata for SEO'],
              skills: ['Next.js', 'SSR', 'Web Performance']
            },
            {
              title: 'Testing & CI/CD Deployment',
              desc: 'Vitest, Playwright E2E, Docker, GitHub Actions and Vercel/Render.',
              hours: 16,
              tasks: ['Unit testing with Vitest', 'End-to-End flows with Playwright', 'Deploy to cloud with CI/CD'],
              skills: ['Testing', 'Docker', 'DevOps CI/CD']
            }
          ]
        }
      ];
    } else if (isPythonML) {
      phasesData = [
        {
          title: 'Phase 1 — Python & Mathematical Foundations',
          duration: '3 weeks',
          topics: [
            {
              title: 'Advanced Python & OOP',
              desc: 'Decorators, generators, object-oriented design, type hints, virtual environments.',
              hours: 12,
              tasks: ['OOP principles & magic methods', 'Generators and context managers', 'Python packaging & poetry'],
              skills: ['Python OOP', 'Clean Code']
            },
            {
              title: 'NumPy & Linear Algebra',
              desc: 'Vectorization, broadcasting, matrix multiplication, eigenvalues, dot products.',
              hours: 14,
              tasks: ['NumPy vector operations', 'Matrix decompositions', 'Vectorized mathematical benchmarks'],
              skills: ['NumPy', 'Linear Algebra']
            },
            {
              title: 'Pandas & Exploratory Data Analysis (EDA)',
              desc: 'Data wrangling, missing data imputation, joins, feature transformations, Seaborn.',
              hours: 15,
              tasks: ['Clean messy datasets with Pandas', 'Aggregations and groupby operations', 'Statistical data visualization with Seaborn'],
              skills: ['Data Wrangling', 'EDA', 'Pandas']
            },
          ]
        },
        {
          title: 'Phase 2 — Classical Machine Learning',
          duration: '4 weeks',
          topics: [
            {
              title: 'Supervised Learning: Regression & Classification',
              desc: 'Linear/Logistic regression, Decision Trees, Random Forests, XGBoost.',
              hours: 20,
              tasks: ['Train Linear & Ridge regression models', 'Decision tree pruning & evaluation', 'Tune XGBoost hyperparameters with Optuna'],
              skills: ['Scikit-Learn', 'Feature Engineering', 'Cross-Validation']
            },
            {
              title: 'Unsupervised Learning & Clustering',
              desc: 'K-Means, PCA dimensional reduction, Hierarchical clustering, anomaly detection.',
              hours: 14,
              tasks: ['Implement K-Means from scratch', 'Principal Component Analysis (PCA)', 'Evaluate silhouette scores'],
              skills: ['Clustering', 'Dimensionality Reduction']
            },
          ]
        },
        {
          title: 'Phase 3 — Deep Learning & LLMs',
          duration: '6 weeks',
          topics: [
            {
              title: 'PyTorch & Neural Networks',
              desc: 'Tensors, autograd, backpropagation, CNNs for computer vision, RNNs.',
              hours: 24,
              tasks: ['Build multi-layer perceptron in PyTorch', 'Implement custom training loop with AdamW', 'Train a CNN image classifier'],
              skills: ['PyTorch', 'Backpropagation', 'Deep Learning']
            },
            {
              title: 'Transformers & LLM Fine-Tuning',
              desc: 'Self-attention mechanism, Hugging Face Transformers, LoRA, RAG pipelines.',
              hours: 26,
              tasks: ['Understand Attention Is All You Need', 'Build a Retrieval-Augmented Generation (RAG) system', 'Fine-tune an open-source model with PEFT/LoRA'],
              skills: ['Transformers', 'RAG', 'Hugging Face']
            }
          ]
        }
      ];
    } else {
      // Default: C++ & DSA tailored roadmap
      phasesData = [
        {
          title: 'Phase 1 — Programming Foundations & Language Core',
          duration: '2 weeks',
          topics: [
            {
              title: 'Variables, Memory Model & Pointers',
              desc: 'Stack vs Heap memory, pointer arithmetic, references, dynamic allocations.',
              hours: 10,
              tasks: ['Understand memory layout and pointers', 'Pass-by-value vs pass-by-reference mechanics', 'Dynamic memory allocation with new/delete'],
              skills: ['Pointers', 'Memory Management']
            },
            {
              title: 'Object-Oriented Programming & Standard Library',
              desc: 'Classes, constructors, templates, vector, map, set, iterators.',
              hours: 12,
              tasks: ['C++ Classes and encapsulation', 'Master STL Vector and Map complexity', 'Implement template functions'],
              skills: ['STL', 'OOP Principles', 'Templates']
            },
          ]
        },
        {
          title: 'Phase 2 — Core Data Structures & Recursion',
          duration: '4 weeks',
          topics: [
            {
              title: 'Arrays, Two Pointers & Sliding Window',
              desc: 'Kadane algorithm, prefix sums, binary search variants, Dutch National Flag.',
              hours: 15,
              tasks: ['Solve Two Sum in O(N)', 'Sliding Window Maximum', 'Binary Search on answer space'],
              skills: ['Two Pointers', 'Binary Search', 'Sliding Window']
            },
            {
              title: 'Linked Lists, Stacks & Queues',
              desc: 'Floyd cycle finding, reverse linked list, monotonic stacks, min queue.',
              hours: 14,
              tasks: ['Reverse Linked List iteratively & recursively', 'Next Greater Element with monotonic stack', 'Implement queue using two stacks'],
              skills: ['Linked Lists', 'Monotonic Stack']
            },
            {
              title: 'Recursion & Backtracking',
              desc: 'Recursion trees, call stacks, subset generation, permutations, N-Queens.',
              hours: 18,
              tasks: ['Understand base cases and recursion trees', 'Subsets and combinations generation', 'Solve N-Queens puzzle'],
              skills: ['Recursion Trees', 'Backtracking']
            },
          ]
        },
        {
          title: 'Phase 3 — Non-Linear Structures & Dynamic Programming',
          duration: '6 weeks',
          topics: [
            {
              title: 'Binary Trees & Binary Search Trees',
              desc: 'DFS/BFS traversals, LCA, diameter, tree path sum, BST validation.',
              hours: 20,
              tasks: ['Tree Traversals recursive & iterative', 'Lowest Common Ancestor in Binary Tree', 'Validate BST invariants'],
              skills: ['Tree Traversals', 'BST', 'Tree Recursion']
            },
            {
              title: 'Graphs: BFS, DFS & Shortest Paths',
              desc: 'Adjacency list, cycle detection, Dijkstra, Bellman-Ford, Topological Sort.',
              hours: 22,
              tasks: ['Graph representation and BFS/DFS', 'Dijkstra shortest path algorithm', 'Topological sort (Kahn’s Algorithm)'],
              skills: ['Graph Traversals', 'Dijkstra', 'Topological Sort']
            },
            {
              title: 'Dynamic Programming: 1D & 2D',
              desc: 'Memoization vs Tabulation, 0/1 Knapsack, Longest Common Subsequence, Grid DP.',
              hours: 25,
              tasks: ['Identify overlapping subproblems', '0/1 Knapsack problem variants', 'Longest Common Subsequence (LCS)'],
              skills: ['Dynamic Programming', 'Memoization', 'State Optimization']
            },
          ]
        }
      ];
    }

    const phases: RoadmapPhase[] = phasesData.map((p, pIdx) => {
      const phaseId = `phase-${pIdx + 1}`;
      const topics: Topic[] = p.topics.map((t, tIdx) => {
        const topicId = `topic-${pIdx + 1}-${tIdx + 1}`;
        const tasks: Task[] = t.tasks.map((tskTitle, kIdx) => {
          const category: Task['category'] =
            params.level === 'Advanced'
              ? kIdx === 2 ? 'quiz' : 'practice'
              : kIdx === 0 ? 'learning' : kIdx === 1 ? 'practice' : 'revision';

          return {
            id: `task-${pIdx + 1}-${tIdx + 1}-${kIdx + 1}`,
            topicId,
            title: tskTitle,
            category,
            durationMinutes: taskDuration,
            completed: false,
            isToday: pIdx === 0 && tIdx === 0 && kIdx < (deadlineDays <= 45 ? 1 : 2),
            stepNumber: kIdx + 1,
          };
        });

        return {
          id: topicId,
          phaseId,
          title: t.title,
          description: t.desc,
          order: tIdx + 1,
          status: pIdx === 0 && tIdx === 0 ? 'in_progress' : pIdx === 0 ? 'upcoming' : 'locked',
          progress: 0,
          estimatedHours: t.hours,
          tasks,
          skillsGained: t.skills,
        };
      });

      return {
        id: phaseId,
        title: p.title,
        duration: `${p.duration} · ${paceLabel} pace`,
        topics,
      };
    });

    return {
      id: `roadmap-${Date.now()}`,
      title: `${params.goal} Roadmap — ${params.goalType}`,
      goal: params.goal,
      level: params.level,
      dailyHours: params.dailyHours,
      deadline: params.deadline,
      goalType: params.goalType,
      phases,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // --- Context-Aware Generative Fallback for Task Breakdown ---
  private synthesizeTaskBreakdown(topicTitle: string, level: string): Task[] {
    const steps = [
      { title: `Understand core concepts & mental model for ${topicTitle}`, cat: 'learning', mins: 15 },
      { title: `Analyze syntax, patterns, and base principles`, cat: 'learning', mins: 20 },
      { title: `Write clean step-by-step implementation from scratch`, cat: 'practice', mins: 25 },
      { title: `Solve 2 standard ${level}-level practice problems`, cat: 'practice', mins: 35 },
      { title: `Revise edge cases, time/space complexity & review summary`, cat: 'revision', mins: 15 },
    ];

    return steps.map((s, idx) => ({
      id: `breakdown-${Date.now()}-${idx}`,
      topicId: 'breakdown-topic',
      title: s.title,
      category: s.cat as Task['category'],
      durationMinutes: s.mins,
      completed: false,
      isToday: true,
      stepNumber: idx + 1,
    }));
  }

  // --- Context-Aware Generative Fallback for Tutor ---
  private synthesizeTutorResponse(question: string, contextTopic: string, level: string): TutorResponseData {
    const qLower = question.toLowerCase();

    if (qLower.includes('recursion')) {
      return {
        text: `### Understanding Recursion Simply 🔄\n\nRecursion is simply a function that **solves a small piece of a problem and calls itself to solve the remaining smaller piece**.\n\nEvery recursive solution MUST have two essential parts:\n1. **Base Case**: The stop condition! Without this, the function calls itself infinitely until the computer runs out of memory (Stack Overflow).\n2. **Recursive Step**: Shrinking the input towards the base case.\n\n#### The Russian Doll Analogy\nOpening a set of Russian Matryoshka nesting dolls: each time you open a doll, you find an identical, smaller doll inside, until you hit the smallest solid doll that cannot be opened (the base case).`,
        codeSnippet: {
          language: 'cpp',
          code: `// Classic Example: Factorial of n (n!)
int factorial(int n) {
    // 1. Base Case: 0! = 1 and 1! = 1
    if (n <= 1) {
        return 1;
    }
    // 2. Recursive Step: n * (n - 1)!
    return n * factorial(n - 1);
}`
        },
        suggestedPrompts: [
          "What is the Call Stack in recursion?",
          "Show me Fibonacci with recursion",
          "Quiz me on recursion",
          "Give me a practice problem"
        ]
      };
    }

    if (qLower.includes('pointer')) {
      return {
        text: `### Pointers Explained Like You're 5 📦\n\nA **variable** is like a box holding a toy (e.g. \`int score = 100;\`).\nA **pointer** is like a piece of paper that doesn't have the toy, but has the **GPS coordinates** of where that box is located in your house!\n\n- \`&\` is the **Address-Of** operator: "Give me the coordinates of this box".\n- \`*\` is the **Dereference** operator: "Go to these coordinates and open the box".`,
        codeSnippet: {
          language: 'cpp',
          code: `int score = 100;
int* ptr = &score; // ptr holds memory address of score

cout << "Address: " << ptr << endl; // e.g. 0x7ffee4b2
cout << "Value: " << *ptr << endl;   // 100

// Modifying the box through the pointer:
*ptr = 200;
cout << "New score: " << score << endl; // 200!`
        },
        suggestedPrompts: [
          "What is a dangling pointer?",
          "Explain pointers vs references",
          "Give me a practice problem on pointers"
        ]
      };
    }

    if (qLower.includes('stl') || qLower.includes('vector') || qLower.includes('map')) {
      return {
        text: `### C++ Standard Template Library (STL) Cheat Sheet 🚀\n\nThe STL provides battle-tested generic data structures and algorithms so you don't reinvent the wheel:\n\n1. **\`std::vector\`**: Dynamic array with O(1) amortized push_back.\n2. **\`std::unordered_map\`**: Hash table with average O(1) lookup/insert.\n3. **\`std::map\`**: Self-balancing Red-Black Tree with O(log N) sorted keys.\n4. **\`std::priority_queue\`**: Max-heap by default, essential for Dijkstra and top-k elements.`,
        codeSnippet: {
          language: 'cpp',
          code: `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

int main() {
    vector<int> nums = {5, 2, 8, 1, 9};
    sort(nums.begin(), nums.end()); // O(N log N)
    
    unordered_map<string, int> freq;
    freq["apple"] = 3;
    
    cout << "Sorted first element: " << nums[0] << endl;
    return 0;
}`
        },
        suggestedPrompts: [
          "When should I use unordered_map vs map?",
          "Quiz me on C++ STL",
          "Explain std::lower_bound"
        ]
      };
    }

    if (qLower.includes('quiz') || qLower.includes('test me')) {
      return {
        text: `Here is an interactive quick check on **${contextTopic || 'Core Computer Science'}** to test your intuition:`,
        quiz: {
          topic: contextTopic || 'Algorithms & Data Structures',
          questions: [
            {
              id: 'q-1',
              question: 'What happens if a recursive function lacks a valid base case?',
              options: [
                'It compiles with a warning',
                'Stack Overflow runtime crash',
                'Returns 0 automatically',
                'Garbage collection cleans it'
              ],
              correctIndex: 1,
              explanation: 'Without a base case, recursive frames continuously push onto the call stack until memory is exhausted, throwing a Stack Overflow error.'
            },
            {
              id: 'q-2',
              question: 'What is the average time complexity to lookup a key in std::unordered_map?',
              options: ['O(N)', 'O(log N)', 'O(1)', 'O(N^2)'],
              correctIndex: 2,
              explanation: 'std::unordered_map uses a hash table providing O(1) expected constant time lookup.'
            }
          ]
        },
        suggestedPrompts: [
          "Explain why unordered_map is O(1)",
          "Give me another quiz",
          "Give me 3 practice problems"
        ]
      };
    }

    if (qLower.includes('problem') || qLower.includes('practice') || qLower.includes('array')) {
      return {
        text: `### 3 Curated High-Yield Practice Problems 🎯\n\n1. **Two Sum (Easy)**\n   *Problem*: Find two indices such that their values sum to target.\n   *Technique*: Use a hash map for O(N) time instead of nested loops.\n\n2. **Maximum Subarray / Kadane's Algorithm (Medium)**\n   *Problem*: Find contiguous subarray with largest sum.\n   *Technique*: Track \`currentSum = max(num, currentSum + num)\`.\n\n3. **Trapping Rain Water (Hard)**\n   *Problem*: Calculate water trapped between elevation bars.\n   *Technique*: Two Pointers or Monotonic Stack.`,
        suggestedPrompts: [
          "Show me the code for Two Sum",
          "Walk me through Kadane's algorithm step-by-step",
          "Quiz me on these problems"
        ]
      };
    }

    // Default friendly response
    return {
      text: `Great question regarding **${contextTopic || 'your learning journey'}**!\n\nAt the **${level}** level, the best way to conquer this is by connecting intuition to code.\n\n- **Focus on the pattern**: Notice how input size scales and what bottlenecks occur.\n- **Verify edge cases**: Zero elements, single element, duplicates, negative numbers.\n- **Write it out**: Pseudocode first before jumping into syntax.\n\nWhat specific part would you like to explore deeper?`,
      suggestedPrompts: [
        "Explain this simply",
        "Give me an example",
        "Quiz me",
        "Give me a practice problem"
      ]
    };
  }

  // --- Dynamic Quiz Generator ---
  private synthesizeQuiz(topicTitle: string): QuizQuestion[] {
    return [
      {
        id: 'quiz-1',
        question: `In ${topicTitle || 'Algorithms'}, what is the primary benefit of choosing an iterative approach over recursion when memory is tightly constrained?`,
        options: [
          'Iterative approaches avoid consuming call stack memory frames',
          'Recursion cannot handle numbers greater than 1000',
          'Iterative approaches are always mathematically faster by O(N)',
          'Iterative loops eliminate time complexity completely'
        ],
        correctIndex: 0,
        explanation: 'Each recursive call adds a stack frame with local variables. Iterative loops preserve constant O(1) auxiliary stack space.'
      },
      {
        id: 'quiz-2',
        question: 'Which of the following operations has O(1) time complexity in a singly linked list?',
        options: [
          'Accessing the k-th element by index',
          'Inserting a new node at the head (given head pointer)',
          'Searching for an arbitrary value',
          'Finding the middle node with two pointers'
        ],
        correctIndex: 1,
        explanation: 'Inserting at the head merely requires adjusting the new node’s next pointer and head reference in constant O(1) time.'
      },
      {
        id: 'quiz-3',
        question: 'Why does std::sort in C++ typically outperform simple quicksort?',
        options: [
          'It uses Introsort: combining Quicksort, Heapsort, and Insertion Sort to guarantee O(N log N) worst-case',
          'It uses bubble sort for large arrays',
          'It uses multi-threading automatically on all arrays',
          'It only works on integers'
        ],
        correctIndex: 0,
        explanation: 'Introsort begins with quicksort and switches to heapsort if recursion depth exceeds a threshold, preventing O(N^2) degradation.'
      }
    ];
  }
}

export const aiService = new AIService();
