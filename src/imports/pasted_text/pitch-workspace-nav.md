Update the existing PITCH workspace navigation and project functionality.

Do not redesign the wider interface.
Preserve the current branding, typography, colours, spacing system and visual identity.

The current navigation combines the Acts and workflow stages too closely and creates a large amount of unused horizontal and vertical space.

Replace it with two clearly separate components:

1. An Act and progress bar
2. A workflow stage navigation

These must be independent components with separate containers, spacing, states and responsive behaviour.

COMPONENT 1: ACT AND PROGRESS BAR

Create a compact horizontal bar directly below the main website header.

The bar should be approximately 44 to 52 pixels high.

On the left, show the three Acts:

• ACT I: FORMULATE
• ACT II: REFINE
• ACT III: FINALISE

Present the Acts as compact text-based navigation items or a subtle segmented control.

Do not stretch each Act across the full width of all its corresponding stages.

Do not create large empty areas beneath the Act labels.

The Acts should be visually secondary to the workflow stages:

• Small uppercase text
• Increased letter spacing
• Muted grey for inactive Acts
• Dark text for the active Act
• A small active indicator
• No numbered circles

Users may select an Act to move to its first incomplete stage.

On the right side of the same bar, show overall project progress.

Include:

• “2 of 6 completed”
• A compact horizontal progress indicator

The progress indicator should contain six visible segments, one for each workflow stage.

The progress indicator must represent completed work, not merely the user’s current position.

Support the following progress segment states:

• Completed
• In progress
• Skipped
• Not started

Use the existing colour palette.

Suggested states:

• Completed: solid dark segment
• Current or in progress: yellow segment
• Skipped: outlined or striped segment
• Not started: light grey segment

Add an accessible tooltip or label for each segment.

COMPONENT 2: WORKFLOW STAGE NAVIGATION

Create a separate horizontal workflow stage component directly underneath the Act and progress bar.

This component contains the six stages:

1. To Pitch or Not to Pitch
2. Research Everything
3. The Storycoaster
4. TITAN
5. Refine
6. Finalise

Use one clear horizontal row.

Reduce the excessive empty vertical space currently surrounding the stage labels.

Suggested component height:

• Approximately 64 to 72 pixels

Each stage should contain:

• Status circle
• Stage number or checkmark
• Stage name
• Large clickable area

Support five stage states:

COMPLETED

• Checkmark inside the status circle
• Dark readable text
• Clearly available to revisit

CURRENT

• Yellow status circle
• Dark bold text
• Strong active indicator along the bottom of the item

IN PROGRESS

• Partially filled or half-ring status circle
• Darker text than an unstarted step

SKIPPED

• Open or dashed status circle
• “Skipped” available in a tooltip or small status label
• The stage remains clickable

NOT STARTED

• Light grey circle
• Muted text

Allow users to click and open any stage regardless of its status.

Do not lock future stages.

DEPENDENCIES AND SKIPPING

Add a secondary action inside every stage:

“Skip for now”

When selected:

• Mark the stage as Skipped
• Save all existing content
• Move to the next stage
• Keep the skipped stage accessible
• Do not count the skipped stage as completed

Where a later stage depends on an earlier stage, show a lightweight warning rather than blocking the user.

Example:

“TITAN works best with an approved Storycoaster. You can continue and add it later.”

Actions:

• Continue anyway
• Go to Storycoaster

Do not use modal warnings for every navigation action.

Only show a warning when missing information will materially affect the next output.

PROJECT MANAGEMENT

Add project management to the main website header.

Directly after the PITCH logo and product name, add a project selector.

Example:

“Saudi Real Estate Pitch  ▾”

The project selector should provide:

• Return to Your pitches
• Switch project
• Create a new pitch
• Rename project
• Duplicate project
• Archive project

Show an autosave status near the project selector or on the right side of the header.

Autosave states:

• Saving…
• Saved just now
• Saved 5 minutes ago
• Unable to save — Retry

Add a “Save & exit” action.

“Save & exit” should:

• Save the current project
• Return the user to the project dashboard
• Preserve the current stage and scroll position

PROJECT DASHBOARD

Ensure the platform includes a “Your pitches” project dashboard.

Users may have multiple pitches active at the same time.

Show project cards containing:

• Project name
• Client or audience
• Current Act
• Current stage
• Completion progress
• Last edited
• Continue action

Include one primary action:

“Create a new pitch”

Also support:

• Rename
• Duplicate
• Archive

Do not add complex analytics, filtering or project management functionality.

AUTOSAVE AND RECOVERY

Automatically save whenever the user:

• Edits content
• Uploads a source
• Changes a stage
• Skips a stage
• Assigns a presenter
• Changes the pitch structure
• Completes a checklist item

Restore the project exactly where the user left it.

Never require users to manually save before navigating to another stage.

RESPONSIVE BEHAVIOUR

On desktop:

• Show all three Acts in the top component
• Show all six stages in the component below
• Show progress on the right side of the Act bar

On tablet:

• Keep the two components separate
• Allow the workflow stages to scroll horizontally
• Keep the active stage visible

On mobile:

• First row: current Act and overall progress
• Second row: current stage, stage status and a workflow menu button
• Open the complete workflow in a drawer or bottom sheet
• Do not compress all six stage names into one unreadable row

IMPORTANT

Do not combine the Acts and stages into one component.

Do not replace the stage navigation with only a generic progress bar.

The Acts explain the methodology.
The stages allow users to work and navigate.
The progress bar communicates overall completion.

These three functions should remain visually related but interactionally distinct.