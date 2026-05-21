## ADDED Requirements

### Requirement: Chat panel intercepts when no profile
The system SHALL prevent sending messages when no LLM Profile is configured and MUST guide the user to configure one.

#### Scenario: No profile, user attempts to send
- **WHEN** user types a message and presses Enter with no LLM Profile configured
- **THEN** the system SHALL NOT call the Agent Server and SHALL display a prompt: "尚未配置 LLM 模型，请在设置中添加" with a clickable link to the Settings tab

#### Scenario: Profile exists, normal send
- **WHEN** user types a message and presses Enter with at least one LLM Profile configured
- **THEN** the message is sent to the Agent Server normally

### Requirement: Server returns clear error when no active profile
The system SHALL return an explicit error from the Agent Server when no active profile is set.

#### Scenario: /chat called without active profile
- **WHEN** a POST /chat request arrives and no active LLM Profile is configured
- **THEN** the server SHALL return an SSE error event with message "No LLM profile configured. Please add one in Settings."

#### Scenario: /profiles returns empty state
- **WHEN** GET /profiles is called and no profiles exist
- **THEN** the response SHALL return success with an empty data array

### Requirement: Settings tab is accessible from gating prompt
The gating prompt in the chat panel SHALL provide one-click navigation to the Settings tab.

#### Scenario: Click gating prompt link
- **WHEN** user clicks the link in the gating prompt
- **THEN** the right panel SHALL switch to the Settings tab
