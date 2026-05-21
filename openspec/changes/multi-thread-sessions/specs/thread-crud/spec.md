## ADDED Requirements

### Requirement: List threads
The system SHALL return all threads ordered by most recently updated.

#### Scenario: Get thread list
- **WHEN** GET /threads is called
- **THEN** the response SHALL contain an array of threads with id, title, created_at, updated_at

### Requirement: Create thread
The system SHALL create a new empty thread with auto-generated title.

#### Scenario: Create thread without title
- **WHEN** POST /threads is called without a title
- **THEN** a new thread is created with title "新会话" and returned

### Requirement: Delete thread
The system SHALL delete a thread and all its messages.

#### Scenario: Delete thread
- **WHEN** DELETE /threads/:id is called
- **THEN** the thread and all associated messages SHALL be removed

### Requirement: Chat routes to thread
The system SHALL accept a threadId in POST /chat and store messages under that thread.

#### Scenario: Send message to thread
- **WHEN** POST /chat includes threadId
- **THEN** user and assistant messages SHALL be persisted to that thread
