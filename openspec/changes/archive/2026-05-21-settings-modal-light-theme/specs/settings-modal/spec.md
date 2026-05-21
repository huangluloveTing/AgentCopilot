## ADDED Requirements

### Requirement: Settings accessible via header button
The system SHALL display a settings gear icon button in the chat panel header that opens LLM configuration in a Modal.

#### Scenario: Click gear opens modal
- **WHEN** user clicks the gear icon in the chat header
- **THEN** a Modal SHALL open with the SettingsPanel content

#### Scenario: Close modal
- **WHEN** user clicks the Modal close button or backdrop
- **THEN** the Modal SHALL close

### Requirement: Layout is two-column
The system SHALL use a two-column layout without a right-side settings panel.

#### Scenario: Right panel removed
- **WHEN** the application loads
- **THEN** only the left sidebar and center chat area SHALL be visible
