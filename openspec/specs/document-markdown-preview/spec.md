## ADDED Requirements

### Requirement: Document preview renders Markdown
The document preview panel SHALL render document content as formatted Markdown instead of plain text.

#### Scenario: Document containing Markdown is selected
- **WHEN** user selects a document with Markdown formatting (headings, lists, code blocks)
- **THEN** the preview panel SHALL display the rendered Markdown

### Requirement: Suggested document preview renders Markdown
The AI suggestion confirm card SHALL render the suggested document content as Markdown preview.

#### Scenario: AI suggests a document with Markdown content
- **WHEN** the AI returns a `[SUGGEST_DOC]` with Markdown-formatted content
- **THEN** the confirm card SHALL show a rendered Markdown preview
