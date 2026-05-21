## ADDED Requirements

### Requirement: Messages persist per thread
The system SHALL store all chat messages in SQLite keyed by thread_id.

#### Scenario: Messages survive restart
- **WHEN** the application restarts
- **THEN** previously sent messages SHALL be loaded when their thread is opened

### Requirement: Auto-generate thread title
The system SHALL generate a thread title from the first user message if no title is provided.

#### Scenario: First message becomes title
- **WHEN** user sends the first message in a new untitled thread
- **THEN** the thread title SHALL be set to the first 30 characters of that message
