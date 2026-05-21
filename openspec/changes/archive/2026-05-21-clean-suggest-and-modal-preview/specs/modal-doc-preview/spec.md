## ADDED Requirements

### Requirement: Document preview opens in Modal
The system SHALL display document preview in an antd Modal instead of the right-side panel.

#### Scenario: Click document in tree
- **WHEN** user clicks a document entry in the knowledge base tree
- **THEN** a Modal SHALL open with the document content rendered in Markdown

#### Scenario: Close Modal
- **WHEN** user clicks the Modal close button or backdrop
- **THEN** the Modal SHALL close and return to the previous view

### Requirement: After save, preview in Modal
When a document is saved from an AI suggestion, the system MAY open the saved document in a Modal for preview.
