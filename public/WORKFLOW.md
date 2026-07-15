AI-Assisted Workflow Report: Settings Form
1. Correctness & Edge Cases
In Round 1 (Lazy), the AI generated a basic form with standard HTML validation. It didn't handle real-time feedback or complex constraints. If a user entered a 500-character bio, the UI didn't warn them until a failed submission.
In Round 2 (Professional), the use of Zod and react-hook-form created a much more robust system. The BIO_MAX_LENGTH was strictly enforced, and the email regex was industry-standard. The logic handled the "isPublic" toggle through a controlled component, ensuring the data state was always in sync with the UI.
2. Accessibility
Round 1 used generic tags and ignored screen readers. Round 2 explicitly included aria-invalid states, aria-describedby links for error messages, and role="alert" for validation feedback. This ensures that a visually impaired user receives immediate audio feedback when they make a typing error.
3. Review Effort & AI Mistakes
The most significant effort in Round 2 was not the React logic, but Environment Configuration. I caught two major AI mistakes:
Tailwind Version Mismatch: The AI suggested a v3 configuration, but the project was running v4, requiring manual intervention to fix the CSS build.
Missing Test Setup: The AI configured Vitest to look for src/setupTests.js but failed to create the file, causing the test suite to crash. I had to manually create this file and import @testing-library/jest-dom.
Review Effort: Round 1 took 30 seconds to prompt but would require 2 hours of refactoring. Round 2 took 10 minutes to prompt and debug but resulted in production-ready code.
4. Final Comparison
Professional prompting feels "slower" at the start because of the spec-writing and plan-reviewing, but it is much faster end-to-end because it eliminates the "debugging loop" that follows poor code generation.