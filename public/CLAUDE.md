# Project Rules

1. **Form Validation:** All forms must use `react-hook-form` paired with a `zod` schema. Raw `useState` for complex form state is prohibited.
2. **Styling Environment:** When using Tailwind CSS, always verify the version (v3 vs v4) and ensure `index.css` is cleared of default Vite styles to prevent UI conflicts.
3. **Accessibility (A11y):** Every input field must have an associated `<label>` and use `aria-invalid` and `aria-describedby` for error reporting.