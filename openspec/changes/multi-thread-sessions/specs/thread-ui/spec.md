## ADDED Requirements

### Requirement: Thread list in sidebar
The system SHALL display a thread list in the left sidebar with a Tab to switch between sessions and knowledge base.

#### Scenario: Thread list visible
- **WHEN** the application loads
- **THEN** the left sidebar SHALL show a thread list under the "会话" Tab

### Requirement: Create thread via button
The system SHALL allow creating a new thread by clicking a button.

#### Scenario: Create new thread
- **WHEN** user clicks "+ 新会话"
- **THEN** a new thread SHALL appear in the list and become the active thread

### Requirement: Switch threads
The system SHALL load thread message history when switching.

#### Scenario: Switch to another thread
- **WHEN** user clicks a different thread in the list
- **THEN** the chat panel SHALL display that thread's message history

### Requirement: Delete thread
The system SHALL allow deleting a thread with confirmation.

#### Scenario: Delete thread
- **WHEN** user clicks delete on a thread and confirms
- **THEN** the thread SHALL be removed from the list and the next thread becomes active
