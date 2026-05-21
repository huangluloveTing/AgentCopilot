## ADDED Requirements

### Requirement: Input glow on focus
Input fields and textareas SHALL emit a cyan glow when focused.

#### Scenario: Textarea gains focus
- **WHEN** user clicks into the chat input textarea
- **THEN** a box-shadow glow of rgba(56, 189, 248, 0.3) SHALL appear with a 200ms transition

#### Scenario: Input loses focus
- **WHEN** user clicks away from the chat input
- **THEN** the glow SHALL fade out over 200ms

### Requirement: Button hover glow
Buttons SHALL show a subtle elevation and glow effect on hover.

#### Scenario: Send button hover
- **WHEN** user hovers over the send button
- **THEN** the button SHALL show a cyan glow shadow and slight brightness increase over 200ms

### Requirement: Message bubble fade-in
Chat messages SHALL animate in when added to the conversation.

#### Scenario: New message appears
- **WHEN** a user or assistant message is added to the chat
- **THEN** it SHALL fade in from below (translateY 8px → 0, opacity 0 → 1) over 300ms

### Requirement: Active tab accent indicator
The active settings/preview tab SHALL use a gradient underline instead of a flat border.

#### Scenario: Active tab shows gradient indicator
- **WHEN** a tab is selected in the right panel
- **THEN** its bottom border SHALL use a 2px cyan-blue gradient (#38bdf8 → #0ea5e9)

### Requirement: Profile card hover elevation
LLM Profile cards in settings SHALL elevate and glow on hover.

#### Scenario: Card hover
- **WHEN** user hovers over a profile card
- **THEN** the card SHALL show a subtle cyan glow border and slight scale-up over 200ms
