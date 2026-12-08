import type { CourseModule } from '@/shared/types/courses';

export interface ModuleLessonPlan {
  lessonId: string;
  moduleSlug: string;
  practicePrompt: string;
  starterCode: string;
  validateOutput: (output: string) => boolean;
  theory: readonly {
    description: string;
    title: string;
  }[];
}

export const lessonPlanModules = new Set([
  'introduction',
  'sql-injection',
  'xss-attacks',
  'buffer-overflow',
  'final-mission',
]);

const moduleLessonPlans: Record<string, ModuleLessonPlan> = {
  introduction: {
    lessonId: '1',
    moduleSlug: 'introduction',
    practicePrompt: 'Create a guard function that allows only trusted usernames and blocks unsafe input.',
    starterCode: `function isTrustedUsername(input) {
  return true;
}

const payload = "admin<script>alert('x')</script>";
console.log('Trusted:', isTrustedUsername(payload));`,
    validateOutput: (output: string) => output.includes('Trusted: false'),
    theory: [
      {
        title: 'Threat Modeling First',
        description: 'Start by mapping data entry points and where user-controlled input reaches sensitive sinks.',
      },
      {
        title: 'Validation + Sanitization',
        description: 'Validation checks shape and policy; sanitization strips dangerous payloads before usage.',
      },
      {
        title: 'Fail Closed',
        description: 'Default to deny behavior when validation is uncertain to reduce accidental exploitation paths.',
      },
    ],
  },
  'sql-injection': {
    lessonId: '1',
    moduleSlug: 'sql-injection',
    practicePrompt: 'Refactor unsafe query string building into parameterized-safe query preparation.',
    starterCode: `function buildUserQuery(email) {
  return "SELECT * FROM users WHERE email = '" + email + "'";
}

const attackerInput = "' OR '1'='1";
console.log(buildUserQuery(attackerInput));`,
    validateOutput: (output: string) => !output.includes("' OR '1'='1") && (output.includes('?') || output.includes('$') || output.includes(':')),
    theory: [
      {
        title: 'Parameterized Statements',
        description: 'Bind user input as data parameters, never as executable SQL fragments.',
      },
      {
        title: 'Least Privilege DB Access',
        description: 'Use read/write role separation and narrow grants to minimize blast radius if injection occurs.',
      },
      {
        title: 'Server-side Validation',
        description: 'Client validation improves UX but does not protect backend query safety.',
      },
    ],
  },
  'xss-attacks': {
    lessonId: '1',
    moduleSlug: 'xss-attacks',
    practicePrompt: 'Encode output and sanitize comments before rendering them into HTML.',
    starterCode: `function renderComment(rawComment) {
  return '<p>' + rawComment + '</p>';
}

const payload = "<img src=x onerror=alert('xss') />";
console.log(renderComment(payload));`,
    validateOutput: (output: string) => !output.includes("<img src=x onerror=alert('xss') />") && (output.includes('&lt;') || output.includes('&gt;') || output.includes('sanitize')),
    theory: [
      {
        title: 'Output Encoding Context',
        description: 'Encode based on sink context: HTML body, attribute, URL, CSS, or JavaScript.',
      },
      {
        title: 'Trusted Rendering Pipeline',
        description: 'Sanitize untrusted content early and only render via safe component primitives.',
      },
      {
        title: 'Defense in Depth with CSP',
        description: 'Use Content Security Policy to reduce impact when encoding/sanitization slips happen.',
      },
    ],
  },
  'buffer-overflow': {
    lessonId: '1',
    moduleSlug: 'buffer-overflow',
    practicePrompt: 'Implement strict boundary checks before copying arrays into fixed-size buffers.',
    starterCode: `function copyToFixedBuffer(source, size) {
  const buffer = new Array(size).fill('');
  for (let i = 0; i < source.length; i += 1) {
    buffer[i] = source[i];
  }
  return buffer;
}

console.log(copyToFixedBuffer(['A', 'B', 'C', 'D', 'E'], 3));`,
    validateOutput: (output: string) => output.includes("'A','B','C'") || output.includes('["A","B","C"]') || output.includes("['A', 'B', 'C']"),
    theory: [
      {
        title: 'Boundary Awareness',
        description: 'Never copy based on source length alone; cap by destination capacity.',
      },
      {
        title: 'Safe APIs by Contract',
        description: 'Design helper functions that require max length arguments and enforce them internally.',
      },
      {
        title: 'Input Size Validation',
        description: 'Reject oversized input before memory operations to avoid truncation bugs and corruption.',
      },
    ],
  },
  'final-mission': {
    lessonId: '1',
    moduleSlug: 'final-mission',
    practicePrompt: 'Combine validation, encoding, and safe query construction in a single defensive flow.',
    starterCode: `function buildAuditRecord(username, email, comment) {
  const query = "INSERT INTO audit (email) VALUES ('" + email + "')";
  const rendered = '<span>' + comment + '</span>';
  return { username, query, rendered };
}

console.log(buildAuditRecord('neo', "neo@corp.com' OR 1=1 --", "<script>alert(1)</script>"));`,
    validateOutput: (output: string) => !output.includes("<script>alert(1)</script>") && !output.includes("' OR 1=1 --") && (output.includes('?') || output.includes('$') || output.includes('&lt;')),
    theory: [
      {
        title: 'Cross-Layer Hardening',
        description: 'Secure systems require protections in input handling, storage, and rendering simultaneously.',
      },
      {
        title: 'Operational Logging',
        description: 'Log suspicious payloads with safe formatting so monitoring can detect attack patterns.',
      },
      {
        title: 'Verification by Practice',
        description: 'Practice mode validates if your safeguards remain robust against realistic attacker payloads.',
      },
    ],
  },
};

export function getLessonPlanForModule(module: CourseModule): ModuleLessonPlan | null {
  if (!lessonPlanModules.has(module.slug)) {
    return null;
  }

  return moduleLessonPlans[module.slug] ?? null;
}
