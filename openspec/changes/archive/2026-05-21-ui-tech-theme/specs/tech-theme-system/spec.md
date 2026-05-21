## ADDED Requirements

### Requirement: Dark sci-fi color palette
The system SHALL use a deep blue-black color palette with cyan-blue accent, replacing the current flat gray scheme.

#### Scenario: Background is deep blue-black
- **WHEN** the application loads
- **THEN** the background color SHALL be #0a0e14 with a subtle 40px grid pattern at 3% opacity

#### Scenario: Accent color is cyan-blue gradient
- **WHEN** accent-colored elements (buttons, links, active borders) render
- **THEN** they SHALL use a cyan-to-blue gradient (#38bdf8 → #0ea5e9)

### Requirement: Glass morphism panels
Sidebar and settings panels SHALL use semi-transparent backgrounds with backdrop blur.

#### Scenario: Panel background is frosted glass
- **WHEN** the document tree sidebar or settings panel renders
- **THEN** its background SHALL be rgba(15, 20, 30, 0.7) with backdrop-filter: blur(12px)

#### Scenario: Panel borders are subtle
- **WHEN** a glass panel renders
- **THEN** its border SHALL be rgba(56, 189, 248, 0.12) — barely visible cyan tint

### Requirement: Grid background texture
The main background SHALL have a subtle tech grid pattern.

#### Scenario: Grid lines visible on empty state
- **WHEN** the chat panel shows the empty state (no messages)
- **THEN** a 40px grid with 3% cyan opacity SHALL be visible behind the content

### Requirement: Typography hierarchy
The system SHALL use system fonts with clear size hierarchy for readability.

#### Scenario: Headers use consistent sizing
- **WHEN** any panel header renders
- **THEN** it SHALL use text-xs font-semibold uppercase tracking-wider
