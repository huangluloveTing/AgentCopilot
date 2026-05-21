## ADDED Requirements

### Requirement: List Profiles
The system SHALL display all configured LLM Profiles with their label, provider, and model.

#### Scenario: Profiles loaded on settings page open
- **WHEN** user opens the Settings tab
- **THEN** all configured profiles are displayed in a list

#### Scenario: No profiles configured
- **WHEN** user opens the Settings tab and no profiles exist
- **THEN** the page displays an empty state with "Add Profile" button

### Requirement: Create Profile
The system SHALL allow users to create a new LLM Profile.

#### Scenario: Successful profile creation
- **WHEN** user fills in label, provider, API key, base URL, and model fields and clicks "Save"
- **THEN** the new profile is saved to config.yaml and appears in the profile list

#### Scenario: Validation on create
- **WHEN** user submits a profile with empty required fields (label, model)
- **THEN** the system SHALL display validation errors for each missing field

### Requirement: Edit Profile
The system SHALL allow users to edit an existing LLM Profile.

#### Scenario: Edit and save
- **WHEN** user clicks "Edit" on a profile, modifies fields, and clicks "Save"
- **THEN** the profile is updated in config.yaml

#### Scenario: Cancel edit
- **WHEN** user modifies fields and clicks "Cancel"
- **THEN** the profile reverts to its original state

### Requirement: Delete Profile
The system SHALL allow users to delete an LLM Profile.

#### Scenario: Delete non-active profile
- **WHEN** user clicks "Delete" on a profile that is not currently active
- **THEN** the profile is removed after confirmation

#### Scenario: Delete active profile
- **WHEN** user deletes the currently active profile and other profiles exist
- **THEN** the system SHALL automatically switch to the first remaining profile

#### Scenario: Delete last profile
- **WHEN** user deletes the only remaining profile
- **THEN** the active profile is cleared and chat shows the gating prompt

### Requirement: Set Default Profile
The system SHALL allow users to designate a profile as the active (default) one.

#### Scenario: Switch active profile
- **WHEN** user selects a different profile as active
- **THEN** subsequent chat messages use that profile's model and credentials

### Requirement: Provider-specific fields
The system SHALL adapt the configuration form based on the selected provider.

#### Scenario: Anthropic provider selected
- **WHEN** user selects provider "anthropic"
- **THEN** the form shows fields: label, apiKey, baseUrl (default: https://api.anthropic.com), model

#### Scenario: OpenAI-compatible provider selected
- **WHEN** user selects provider "openai-compatible"
- **THEN** the form shows fields: label, apiKey, baseUrl (required), model
