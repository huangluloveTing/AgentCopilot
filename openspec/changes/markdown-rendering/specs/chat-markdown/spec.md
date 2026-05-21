## ADDED Requirements

### Requirement: Chat messages render Markdown
The chat message bubbles SHALL render Markdown content including headings, lists, links, bold, italic, and inline code.

#### Scenario: AI response contains Markdown
- **WHEN** the AI returns a message with `# Title`, `**bold**`, `- list items`
- **THEN** the chat bubble SHALL render the formatted Markdown rather than raw text

### Requirement: Code blocks with syntax highlighting
Code blocks in chat messages SHALL be rendered with syntax highlighting using a dark theme.

#### Scenario: AI response contains a code block
- **WHEN** the AI returns a message with a fenced code block (```javascript ... ```)
- **THEN** the code SHALL be displayed with JavaScript syntax highlighting in a dark-themed code block

### Requirement: Inline code rendering
Inline code (backtick-wrapped) SHALL be rendered distinctly from surrounding text.

#### Scenario: Message contains inline code
- **WHEN** the AI returns text with `const x = 1` in backticks
- **THEN** the inline code SHALL be rendered with a distinct background and monospace font
