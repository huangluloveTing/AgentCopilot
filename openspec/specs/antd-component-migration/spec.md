## ADDED Requirements

### Requirement: Layout uses antd Layout
The system SHALL use antd Layout, Layout.Sider, and Layout.Content for the three-column shell.

#### Scenario: Three-column layout renders
- **WHEN** the app loads
- **THEN** the left panel SHALL be Layout.Sider (260px), center SHALL be Layout.Content, right SHALL be Layout.Sider (400px)

### Requirement: Chat uses antd Input and Button
The chat input SHALL use Input.TextArea and the send button SHALL use Button with type="primary".

#### Scenario: Send message via antd components
- **WHEN** user types a message and clicks the primary Button labeled "发送"
- **THEN** the message is sent with the same behavior as before

### Requirement: Settings uses antd Form
The settings page SHALL use antd Form, Form.Item, Input, Select, and Button for profile management.

#### Scenario: Create profile via antd Form
- **WHEN** user fills in the Form fields and clicks Submit
- **THEN** the profile is created with validation messages displayed by Form.Item

### Requirement: Delete uses Popconfirm
Profile deletion SHALL use antd Popconfirm for confirmation instead of inline buttons.

#### Scenario: Delete confirmation via Popconfirm
- **WHEN** user clicks "删除" on a profile
- **THEN** a Popconfirm popup SHALL appear asking for confirmation

### Requirement: Empty state uses antd Empty
Empty states SHALL use antd Empty component with custom description.

#### Scenario: No documents or profiles
- **WHEN** a list has no items
- **THEN** antd Empty component SHALL render with contextual text
