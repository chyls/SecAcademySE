import type { CourseModule } from '@/shared/types/courses';

export const courseModules: CourseModule[] = [
  {
    slug: 'introduction',
    name: 'Introduction',
    title: 'Web Vulnerabilities',
    subtitle: 'Module 01',
    objective: 'Master the fundamentals of secure coding and exploit awareness in modern web stacks.',
    nodes: [
      { id: '1', title: 'Threat Landscape', status: 'completed' },
      { id: '2', title: 'Manual Exploitation', status: 'active' },
      { id: '3', title: 'Prevention Methods', status: 'locked' },
      { id: '4', title: 'Defensive Architecture', status: 'locked' },
      { id: '5', title: 'BOSS FIGHT', status: 'boss' },
    ],
  },
  {
    slug: 'sql-injection',
    name: 'SQL Injection',
    title: 'Database Attack Surface',
    subtitle: 'Module 02',
    objective: 'Learn SQLi payload patterns and harden query layers with parameterized statements.',
    available: true,
    nodes: [
      { id: '1', title: 'UNION Attacks', status: 'completed' },
      { id: '2', title: 'Blind SQLi', status: 'active' },
      { id: '3', title: 'ORM Weaknesses', status: 'locked' },
      { id: '4', title: 'WAF Evasion', status: 'locked' },
      { id: '5', title: 'BOSS FIGHT', status: 'boss' },
    ],
  },
  {
    slug: 'xss-attacks',
    name: 'XSS Attacks',
    title: 'Client-Side Exploits',
    subtitle: 'Module 03',
    objective: 'Eliminate reflected, stored, and DOM XSS by combining sanitization and CSP strategies.',
    available: true,
    nodes: [
      { id: '1', title: 'Reflected XSS', status: 'completed' },
      { id: '2', title: 'Stored XSS', status: 'active' },
      { id: '3', title: 'DOM XSS', status: 'locked' },
      { id: '4', title: 'CSP Hardening', status: 'locked' },
      { id: '5', title: 'BOSS FIGHT', status: 'boss' },
    ],
  },
  {
    slug: 'buffer-overflow',
    name: 'Buffer Overflow',
    title: 'Memory Corruption Basics',
    subtitle: 'Module 04',
    objective: 'Understand memory safety risks and enforce safe boundaries in low-level components.',
    nodes: [
      { id: '1', title: 'Stack Basics', status: 'completed' },
      { id: '2', title: 'Control Hijack', status: 'active' },
      { id: '3', title: 'ASLR & DEP', status: 'locked' },
      { id: '4', title: 'Secure Patterns', status: 'locked' },
      { id: '5', title: 'BOSS FIGHT', status: 'boss' },
    ],
  },
  {
    slug: 'final-mission',
    name: 'Final Mission',
    title: 'Red-Team vs Blue-Team Simulation',
    subtitle: 'Module 05',
    objective: 'Apply all learned skills in a full kill-chain simulation and defense operation.',
    nodes: [
      { id: '1', title: 'Recon', status: 'completed' },
      { id: '2', title: 'Initial Access', status: 'active' },
      { id: '3', title: 'Privilege Escalation', status: 'locked' },
      { id: '4', title: 'Containment', status: 'locked' },
      { id: '5', title: 'BOSS FIGHT', status: 'boss' },
    ],
  },
  {
    slug: 'javascript-mvp',
    name: 'JavaScript MVP Lab',
    title: 'JavaScript Secure Coding Template',
    subtitle: 'Module 06',
    objective: 'Use Learn Mode and Practice Mode to build secure JavaScript habits with a runnable compiler and AI fixer.',
    nodes: [
      { id: '1', title: 'Learn: Validation', status: 'completed' },
      { id: '2', title: 'Practice: Code Runner', status: 'active' },
      { id: '3', title: 'Practice: AI Code Fixer', status: 'locked' },
      { id: '4', title: 'Test Cases', status: 'locked' },
      { id: '5', title: 'MVP CHECKPOINT', status: 'boss' },
    ],
  },
];

// The module the "Courses" links open: the first one that is actually working.
export const defaultCourseModule: CourseModule = courseModules.find((module) => module.available) ?? courseModules[0];

export function findCourseModule(slug: string): CourseModule | undefined {
  return courseModules.find((module) => module.slug === slug);
}
