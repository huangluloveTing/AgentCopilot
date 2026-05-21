## ADDED Requirements

### Requirement: Global antd dark theme
The system SHALL use antd ConfigProvider with darkAlgorithm and custom token overrides.

#### Scenario: App loads with dark sci-fi theme
- **WHEN** the application renders
- **THEN** antd components SHALL use the dark theme algorithm with primary color #38bdf8
- **AND** the background SHALL be #0a0e14 with a 40px grid pattern

#### Scenario: Glass-morphism panels
- **WHEN** sidebar and card components render
- **THEN** their background SHALL be semi-transparent rgba(15, 20, 30, 0.7) with backdrop blur

### Requirement: Custom token overrides
The system SHALL override antd design tokens to match the cyan-tech color scheme.

#### Scenario: Button uses custom primary color
- **WHEN** a primary Button renders
- **THEN** it SHALL use #38bdf8 as its background with #0ea5e9 on hover

#### Scenario: Border uses subtle cyan
- **WHEN** any bordered component renders
- **THEN** borders SHALL be rgba(56, 189, 248, 0.12)
