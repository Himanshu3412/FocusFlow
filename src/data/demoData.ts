import { Roadmap, Task, UserProfile, Achievement, StudySession, ChatMessage } from '../types';
import { getDaysAgo } from '../utils/dateUtils';

export const DEMO_USER: UserProfile = {
  name: 'Alex Rivera',
  email: 'alex.rivera@student.edu',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  currentLevel: 'Intermediate',
  dailyStudyHours: 3,
  deadline: '2026-11-15',
  primaryGoal: 'C++ & Data Structures & Algorithms for Placements',
  goalType: 'Placement',
  theme: 'dark',
  soundEnabled: true,
  notificationsEnabled: true,
  aiProvider: 'demo',
  isDemoUser: true,
};

export const DEMO_TASKS: Task[] = [
  {
    id: 'demo-task-1',
    topicId: 'topic-stl',
    title: 'Learn STL Vector, Map & Unordered_map',
    category: 'learning',
    durationMinutes: 30,
    completed: false,
    isToday: true,
    stepNumber: 1,
  },
  {
    id: 'demo-task-2',
    topicId: 'topic-arrays',
    title: 'Solve Two Sum & Kadane\'s Algorithm (LeetCode)',
    category: 'practice',
    durationMinutes: 45,
    completed: false,
    isToday: true,
    stepNumber: 2,
  },
  {
    id: 'demo-task-3',
    topicId: 'topic-functions',
    title: 'Revise Pass-by-Reference & Pointer Arithmetic',
    category: 'revision',
    durationMinutes: 20,
    completed: false,
    isToday: true,
    stepNumber: 3,
  },
  {
    id: 'demo-task-4',
    topicId: 'topic-recursion',
    title: 'Understand Base Cases & Call Stack in Recursion',
    category: 'learning',
    durationMinutes: 25,
    completed: true,
    completedAt: new Date().toISOString(),
    isToday: true,
    stepNumber: 4,
  },
];

export const DEMO_ROADMAP: Roadmap = {
  id: 'demo-roadmap-cpp-dsa',
  title: 'C++ & DSA Placement Roadmap',
  goal: 'C++ & Data Structures & Algorithms for Placements',
  level: 'Intermediate',
  dailyHours: 3,
  deadline: '2026-11-15',
  goalType: 'Placement',
  createdAt: '2026-08-25T10:00:00Z',
  updatedAt: new Date().toISOString(),
  phases: [
    {
      id: 'phase-1',
      title: 'Phase 1 — C++ Fundamentals',
      duration: '2 weeks',
      topics: [
        {
          id: 'topic-basics',
          phaseId: 'phase-1',
          title: 'Variables, Types & Operators',
          description: 'Memory layout, primitives, type casting, bitwise operators.',
          order: 1,
          status: 'completed',
          progress: 100,
          estimatedHours: 6,
          tasks: [
            { id: 't-b1', topicId: 'topic-basics', title: 'Primitive data types & sizes', category: 'learning', durationMinutes: 30, completed: true, isToday: false },
            { id: 't-b2', topicId: 'topic-basics', title: 'Bit manipulation basics', category: 'practice', durationMinutes: 45, completed: true, isToday: false },
          ],
          skillsGained: ['Primitive Types', 'Bitwise Operations', 'Scoping']
        },
        {
          id: 'topic-loops',
          phaseId: 'phase-1',
          title: 'Control Flow & Loops',
          description: 'Conditionals, nested for/while loops, break/continue mechanics.',
          order: 2,
          status: 'completed',
          progress: 100,
          estimatedHours: 6,
          tasks: [
            { id: 't-l1', topicId: 'topic-loops', title: 'Nested pattern printing problems', category: 'practice', durationMinutes: 60, completed: true, isToday: false },
          ],
          skillsGained: ['Loop optimization', 'Pattern logic']
        },
        {
          id: 'topic-functions',
          phaseId: 'phase-1',
          title: 'Functions & Pointers',
          description: 'Pass-by-value vs reference, pointer arithmetic, dynamic memory with new/delete.',
          order: 3,
          status: 'completed',
          progress: 100,
          estimatedHours: 8,
          tasks: [
            { id: 't-f1', topicId: 'topic-functions', title: 'Pointers vs References', category: 'learning', durationMinutes: 40, completed: true, isToday: false },
            { id: 't-f2', topicId: 'topic-functions', title: 'Pointer arithmetic practice', category: 'practice', durationMinutes: 50, completed: true, isToday: false },
          ],
          skillsGained: ['Memory safety', 'Heap vs Stack', 'Pointers']
        },
        {
          id: 'topic-stl',
          phaseId: 'phase-1',
          title: 'Standard Template Library (STL)',
          description: 'Vectors, iterators, sets, maps, pair, priority_queue, sorting algorithms.',
          order: 4,
          status: 'in_progress',
          progress: 75,
          estimatedHours: 12,
          tasks: [
            { id: 't-s1', topicId: 'topic-stl', title: 'Vectors & Iterators mastery', category: 'learning', durationMinutes: 35, completed: true, isToday: false },
            { id: 't-s2', topicId: 'topic-stl', title: 'std::map and unordered_map lookup complexities', category: 'learning', durationMinutes: 30, completed: false, isToday: true },
            { id: 't-s3', topicId: 'topic-stl', title: 'STL Algorithm functions: sort, binary_search, count', category: 'practice', durationMinutes: 40, completed: false, isToday: false },
          ],
          skillsGained: ['STL Containers', 'Iterators', 'Time Complexity']
        },
      ],
    },
    {
      id: 'phase-2',
      title: 'Phase 2 — Core Data Structures',
      duration: '4 weeks',
      topics: [
        {
          id: 'topic-arrays',
          phaseId: 'phase-2',
          title: 'Arrays & Two Pointers',
          description: 'Sliding window, two pointers, prefix sums, Kadane algorithm.',
          order: 5,
          status: 'completed',
          progress: 100,
          estimatedHours: 14,
          tasks: [
            { id: 't-a1', topicId: 'topic-arrays', title: 'Implement Two Sum in O(N)', category: 'practice', durationMinutes: 30, completed: true, isToday: false },
            { id: 't-a2', topicId: 'topic-arrays', title: 'Sliding Window Maximum', category: 'practice', durationMinutes: 45, completed: true, isToday: false },
          ],
          skillsGained: ['Sliding Window', 'Prefix Sum', 'Kadane']
        },
        {
          id: 'topic-linkedlists',
          phaseId: 'phase-2',
          title: 'Linked Lists',
          description: 'Singly, doubly, circular, Floyd cycle detection, fast & slow pointers.',
          order: 6,
          status: 'completed',
          progress: 100,
          estimatedHours: 10,
          tasks: [
            { id: 't-ll1', topicId: 'topic-linkedlists', title: 'Reverse a Linked List (Iterative + Recursive)', category: 'practice', durationMinutes: 40, completed: true, isToday: false },
            { id: 't-ll2', topicId: 'topic-linkedlists', title: 'Detect cycle using Floyd’s algorithm', category: 'practice', durationMinutes: 35, completed: true, isToday: false },
          ],
          skillsGained: ['Pointer Manipulation', 'Floyd Algorithm']
        },
        {
          id: 'topic-stackqueue',
          phaseId: 'phase-2',
          title: 'Stacks & Queues',
          description: 'Next Greater Element, monotonic stacks, circular queues, deque.',
          order: 7,
          status: 'completed',
          progress: 100,
          estimatedHours: 10,
          tasks: [
            { id: 't-sq1', topicId: 'topic-stackqueue', title: 'Valid Parentheses & Min Stack', category: 'practice', durationMinutes: 35, completed: true, isToday: false },
            { id: 't-sq2', topicId: 'topic-stackqueue', title: 'Next Greater Element using monotonic stack', category: 'practice', durationMinutes: 45, completed: true, isToday: false },
          ],
          skillsGained: ['Monotonic Stack', 'LIFO / FIFO Patterns']
        },
        {
          id: 'topic-recursion',
          phaseId: 'phase-2',
          title: 'Recursion & Backtracking',
          description: 'Call stacks, subset generation, permutations, N-Queens, Sudoku solver.',
          order: 8,
          status: 'in_progress',
          progress: 60,
          estimatedHours: 16,
          tasks: [
            { id: 't-r1', topicId: 'topic-recursion', title: 'Base cases & recursion trees', category: 'learning', durationMinutes: 25, completed: true, isToday: true },
            { id: 't-r2', topicId: 'topic-recursion', title: 'Subsets & Permutations generation', category: 'practice', durationMinutes: 50, completed: false, isToday: false },
            { id: 't-r3', topicId: 'topic-recursion', title: 'N-Queens problem breakdown', category: 'practice', durationMinutes: 60, completed: false, isToday: false },
          ],
          skillsGained: ['Recursion Tree', 'Backtracking', 'Call Stack Analysis']
        },
      ],
    },
    {
      id: 'phase-3',
      title: 'Phase 3 — Advanced DSA',
      duration: '6 weeks',
      topics: [
        {
          id: 'topic-trees',
          phaseId: 'phase-3',
          title: 'Binary Trees & BST',
          description: 'Traversals (Inorder/Pre/Post/Level), LCA, diameter, AVL balances.',
          order: 9,
          status: 'upcoming',
          progress: 25,
          estimatedHours: 18,
          tasks: [
            { id: 't-tr1', topicId: 'topic-trees', title: 'Tree traversals recursive & iterative', category: 'learning', durationMinutes: 45, completed: true, isToday: false },
            { id: 't-tr2', topicId: 'topic-trees', title: 'Lowest Common Ancestor in Binary Tree', category: 'practice', durationMinutes: 50, completed: false, isToday: false },
          ],
          skillsGained: ['Tree Traversals', 'BST Invariants', 'Recursion on Trees']
        },
        {
          id: 'topic-graphs',
          phaseId: 'phase-3',
          title: 'Graphs & Traversals',
          description: 'BFS, DFS, Dijkstra, Bellman-Ford, Topological Sort, Disjoint Set Union.',
          order: 10,
          status: 'upcoming',
          progress: 10,
          estimatedHours: 20,
          tasks: [
            { id: 't-g1', topicId: 'topic-graphs', title: 'Adjacency list representation & BFS/DFS', category: 'learning', durationMinutes: 40, completed: true, isToday: false },
            { id: 't-g2', topicId: 'topic-graphs', title: 'Cycle detection in directed & undirected graphs', category: 'practice', durationMinutes: 55, completed: false, isToday: false },
          ],
          skillsGained: ['Graph Modeling', 'Shortest Paths', 'DSU']
        },
        {
          id: 'topic-dp',
          phaseId: 'phase-3',
          title: 'Dynamic Programming',
          description: 'Memoization vs Tabulation, 0/1 Knapsack, Longest Common Subsequence, DP on Grids.',
          order: 11,
          status: 'locked',
          progress: 0,
          estimatedHours: 24,
          tasks: [
            { id: 't-dp1', topicId: 'topic-dp', title: 'Identify overlapping subproblems & optimal substructure', category: 'learning', durationMinutes: 40, completed: false, isToday: false },
            { id: 't-dp2', topicId: 'topic-dp', title: '0/1 Knapsack problem variants', category: 'practice', durationMinutes: 60, completed: false, isToday: false },
          ],
          skillsGained: ['State transitions', 'DP optimization']
        },
      ],
    },
  ],
};

// Generate realistic 12-day active study sessions to yield 42.5 total hours
export const DEMO_SESSIONS: StudySession[] = [
  { id: 's-0', date: getDaysAgo(0), durationMinutes: 75, taskTitle: 'STL Vectors & Array practice', mode: 'pomodoro' },
  { id: 's-1', date: getDaysAgo(1), durationMinutes: 180, taskTitle: 'Recursion Call Stack & Subsets', mode: 'pomodoro' },
  { id: 's-2', date: getDaysAgo(2), durationMinutes: 195, taskTitle: 'Linked Lists Floyd Cycle practice', mode: 'pomodoro' },
  { id: 's-3', date: getDaysAgo(3), durationMinutes: 210, taskTitle: 'Stack & Monotonic Queue problems', mode: 'pomodoro' },
  { id: 's-4', date: getDaysAgo(4), durationMinutes: 165, taskTitle: 'Sliding Window problems', mode: 'custom' },
  { id: 's-5', date: getDaysAgo(5), durationMinutes: 240, taskTitle: 'Two Pointers & Binary Search', mode: 'pomodoro' },
  { id: 's-6', date: getDaysAgo(6), durationMinutes: 180, taskTitle: 'Pointer arithmetic revision', mode: 'pomodoro' },
  { id: 's-7', date: getDaysAgo(7), durationMinutes: 195, taskTitle: 'C++ Functions & References', mode: 'pomodoro' },
  { id: 's-8', date: getDaysAgo(8), durationMinutes: 210, taskTitle: 'Patterns & nested loops practice', mode: 'pomodoro' },
  { id: 's-9', date: getDaysAgo(9), durationMinutes: 180, taskTitle: 'Bit manipulation tricks', mode: 'custom' },
  { id: 's-10', date: getDaysAgo(10), durationMinutes: 240, taskTitle: 'C++ Primitives & Memory layout', mode: 'pomodoro' },
  { id: 's-11', date: getDaysAgo(11), durationMinutes: 210, taskTitle: 'Introduction to C++ & IDE setup', mode: 'pomodoro' },
  { id: 's-12', date: getDaysAgo(12), durationMinutes: 180, taskTitle: 'Placement syllabus orientation', mode: 'pomodoro' },
  // Occasional prior sessions
  { id: 's-15', date: getDaysAgo(15), durationMinutes: 120, taskTitle: 'Initial aptitude review', mode: 'custom' },
  { id: 's-18', date: getDaysAgo(18), durationMinutes: 90, taskTitle: 'Orientation & Goal setting', mode: 'custom' },
];

export const DEMO_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-7-day',
    title: '7 Day Streak 🔥',
    description: 'Studied for 7 consecutive days without missing a beat.',
    icon: '🔥',
    unlocked: true,
    unlockedAt: '2026-08-31T20:00:00Z',
    progress: 7,
    maxProgress: 7,
    type: 'streak',
  },
  {
    id: 'ach-30-day',
    title: '30 Day Streak 🚀',
    description: 'Maintain unstoppable momentum for 30 consecutive days.',
    icon: '🚀',
    unlocked: false,
    progress: 12,
    maxProgress: 30,
    type: 'streak',
  },
  {
    id: 'ach-10-hours',
    title: '10 Hours Studied 📚',
    description: 'Log your first 10 hours of focused deep study.',
    icon: '📚',
    unlocked: true,
    unlockedAt: '2026-08-28T16:00:00Z',
    progress: 10,
    maxProgress: 10,
    type: 'hours',
  },
  {
    id: 'ach-50-tasks',
    title: '50 Tasks Completed 💻',
    description: 'Check off 50 learning and practice challenges.',
    icon: '💻',
    unlocked: true,
    unlockedAt: '2026-09-02T18:30:00Z',
    progress: 50,
    maxProgress: 50,
    type: 'tasks',
  },
  {
    id: 'ach-100-tasks',
    title: 'Centurion (100 Tasks) ⚡',
    description: 'Complete 100 structured roadmap tasks.',
    icon: '⚡',
    unlocked: false,
    progress: 87,
    maxProgress: 100,
    type: 'tasks',
  },
  {
    id: 'ach-first-roadmap',
    title: 'First Roadmap Completed 🏆',
    description: 'Finish all phases and topics in a study plan.',
    icon: '🏆',
    unlocked: false,
    progress: 68,
    maxProgress: 100,
    type: 'roadmaps',
  },
  {
    id: 'ach-pomo-master',
    title: 'Pomodoro Champion ⏱️',
    description: 'Complete 25 focused Pomodoro intervals.',
    icon: '⏱️',
    unlocked: true,
    unlockedAt: '2026-09-04T12:00:00Z',
    progress: 25,
    maxProgress: 25,
    type: 'pomodoros',
  },
];

export const DEMO_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'assistant',
    text: "Hello Alex! 👋 I'm your FocusFlow AI study buddy. You're currently mastering **STL** and **Recursion** for your C++ & DSA placements. What can I help clarify for you today?",
    timestamp: '10:00 AM',
    suggestedPrompts: [
      "Explain recursion simply",
      "Explain pointers like I'm a beginner",
      "Give me 3 array problems",
      "Quiz me on C++ STL"
    ]
  },
  {
    id: 'msg-2',
    sender: 'user',
    text: "Explain pointers like I'm a beginner.",
    timestamp: '10:02 AM'
  },
  {
    id: 'msg-3',
    sender: 'assistant',
    text: "Imagine your computer's RAM is a giant street lined with houses, and each house has a unique **street number** (memory address).\n\n1. **A normal variable** (`int score = 42;`) is the person living inside House #104.\n2. **A pointer** (`int* ptr = &score;`) is a sticky note in your pocket that simply writes down: *'Go to House #104'*.\n3. **Dereferencing** (`*ptr`) means knocking on that house door and seeing who is inside (the value `42`).\n\nHere is what it looks like in C++:",
    codeSnippet: {
      language: 'cpp',
      code: `int score = 42;          // A variable storing the value 42
int* ptr = &score;       // ptr stores the ADDRESS of score (& = address-of)

cout << ptr << endl;     // Prints 0x7ffd5e... (house address)
cout << *ptr << endl;    // Prints 42 (* dereferences the address)`
    },
    timestamp: '10:02 AM',
    suggestedPrompts: [
      "What is pass-by-reference vs pointer?",
      "Give me a practice problem on pointers",
      "Explain dynamic memory with new/delete"
    ]
  }
];
