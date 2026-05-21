## ADDED Requirements

### Requirement: Chat bubbles do not show SUGGEST_DOC blocks
The system SHALL strip `[SUGGEST_DOC]...[/SUGGEST_DOC]` blocks from chat message text before display.

#### Scenario: AI response contains suggest block
- **WHEN** the AI returns text containing `[SUGGEST_DOC]...[/SUGGEST_DOC]`
- **THEN** the chat bubble SHALL NOT display the suggest block content or markers

#### Scenario: AI response without suggest block
- **WHEN** the AI returns text without a suggest block
- **THEN** the chat bubble SHALL display the full text unchanged
