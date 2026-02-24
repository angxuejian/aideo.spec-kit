# Auto-Generate Video Page Specification

## Purpose
The auto-generate video page provides a streamlined interface that allows users to generate videos from text input with a single action. The page orchestrates the entire workflow from text to scene, to image, to video generation, with optional voiceover integration based on user preference.

## ADDED Requirements

### Requirement: Single-Page Video Generation Interface
The system SHALL provide a single page with text input and voiceover toggle for video generation.

#### Scenario: Page Access and Display
- **WHEN** user navigates to `/auto-video` endpoint
- **THEN** the system SHALL display the auto-generate video page
- **AND** the system SHALL include a text input field, voiceover toggle, and confirmation button

#### Scenario: User Input and Toggle
- **WHEN** user enters text content in the input field
- **AND** user sets the voiceover toggle to enabled or disabled
- **THEN** the system SHALL capture both the text input and voiceover preference

### Requirement: Conditional Text-to-Scene Processing
The system SHALL modify the system prompt for text-to-scene API based on voiceover toggle state.

#### Scenario: Voiceover Enabled Processing
- **WHEN** user confirms generation with voiceover enabled
- **THEN** the system SHALL call text-to-scene API with modified system prompt that includes conversational elements
- **AND** the system SHALL include additional field for spoken content

#### Scenario: Voiceover Disabled Processing
- **WHEN** user confirms generation with voiceover disabled
- **THEN** the system SHALL call text-to-scene API with standard system prompt
- **AND** the system SHALL proceed with normal scene generation

### Requirement: Image Generation Integration
The system SHALL use the text-to-scene result to call image-gen API.

#### Scenario: Successful Image Generation
- **WHEN** text-to-scene API returns successfully
- **THEN** the system SHALL call image-gen API using the scene result
- **AND** the system SHALL wait for image generation to complete

#### Scenario: Failed Image Generation
- **WHEN** image generation fails
- **THEN** the system SHALL display appropriate error message
- **AND** the system SHALL stop further processing

### Requirement: Conditional Voice Generation
The system SHALL conditionally call text-to-voice API based on voiceover toggle.

#### Scenario: Voiceover Enabled with Successful Generation
- **WHEN** voiceover toggle is enabled and text-to-voice API call is made
- **THEN** the system SHALL use appropriate text content for voice generation
- **AND** the system SHALL wait for voice generation to complete before proceeding

#### Scenario: Voiceover Disabled
- **WHEN** voiceover toggle is disabled
- **THEN** the system SHALL skip text-to-voice API call
- **AND** the system SHALL proceed directly to video generation

### Requirement: Conditional Video Generation API Calls
The system SHALL use different video-gen API patterns based on voiceover toggle.

#### Scenario: Video Generation with Voiceover
- **WHEN** voiceover is enabled and both image and voice assets are ready
- **THEN** the system SHALL call video-gen API with both image_url and audio_url in the input object
- **AND** the system SHALL use the appropriate model for video generation with audio

#### Scenario: Video Generation without Voiceover
- **WHEN** voiceover is disabled and image asset is ready
- **THEN** the system SHALL call video-gen API with only img_url in the input object
- **AND** the system SHALL use the wan2.5-i2v-preview model for video generation without audio

### Requirement: Video Display and Output
The system SHALL display the final generated video to the user.

#### Scenario: Successful Video Generation
- **WHEN** video generation completes successfully
- **THEN** the system SHALL display the video in the UI
- **AND** the system SHALL provide download functionality for the video

#### Scenario: Failed Video Generation
- **WHEN** video generation fails
- **THEN** the system SHALL display appropriate error message
- **AND** the system SHALL provide option to retry the process