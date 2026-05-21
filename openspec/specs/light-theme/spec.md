## ADDED Requirements

### Requirement: Light theme applied globally
The system SHALL use antd defaultAlgorithm (light theme) with custom cyan accent tokens.

#### Scenario: App renders with light background
- **WHEN** the application loads
- **THEN** the background SHALL be white (#ffffff) with a subtle 40px grid pattern

#### Scenario: Panels have light background
- **WHEN** sidebar and card components render
- **THEN** their background SHALL be light (#f8fafc) with subtle borders

#### Scenario: Text is dark
- **WHEN** any text renders
- **THEN** primary text SHALL be #1e293b and secondary text SHALL be #64748b
