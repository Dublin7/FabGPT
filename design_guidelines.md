# Design Guidelines: FABS GPT - Neon Cyberpunk AI Chat

## Design Approach

**Selected Approach:** Dark Cyberpunk Aesthetic with Neon Accents

**Justification:** A futuristic AI chat interface with a cyberpunk-inspired dark theme featuring neon violet, purple, and magenta accents. This creates a striking, modern visual identity that stands out while maintaining excellent readability and usability.

**Core Principles:**
- Dark background with vibrant neon highlights
- High contrast for excellent readability
- Cyberpunk-inspired color palette (neon violet, purple, magenta)
- Modern, futuristic interface design
- Conversation-first layout with maximum focus

## Color Palette

**Primary Colors:**
- Neon Violet (Primary): HSL 280 85% 65% - Main interactive elements, buttons, links
- Neon Purple (Accent): HSL 270 85% 70% - Secondary highlights, hover states
- Neon Magenta (Highlights): HSL 320 85% 65% - Special emphasis, active states

**Background & Surfaces:**
- Background: HSL 0 0% 5% - Very dark, nearly black
- Card/Surface: HSL 0 0% 8% - Slightly elevated surfaces
- Sidebar: HSL 0 0% 6% - Subtle differentiation
- Borders: HSL 0 0% 15% - Subtle separation

**Text Colors:**
- Primary Text: HSL 0 0% 95% - High contrast on dark
- Secondary Text: HSL 0 0% 70% - Metadata, timestamps
- Muted Text: HSL 0 0% 50% - Least important info

## Typography

**Font Stack:**
- Primary: Inter (Google Fonts) - clean, highly readable for UI
- Monospace: JetBrains Mono - for code blocks within messages

**Hierarchy:**
- Chat messages: text-base (16px), font-normal, leading-relaxed
- User input: text-base (16px), font-normal
- Timestamps/metadata: text-xs (12px), font-medium
- System messages: text-sm (14px), font-medium
- Empty state headings: text-2xl (24px), font-semibold

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, and 8
- Component padding: p-4, p-6
- Message spacing: space-y-4, space-y-6
- Input areas: p-3, p-4
- Margins: m-2, m-4

**Container Structure:**
- Full viewport height layout (h-screen)
- Fixed header with app branding (h-16)
- Scrollable message area (flex-1 overflow-y-auto)
- Fixed bottom input bar (sticky positioning)
- Max conversation width: max-w-3xl centered

## Component Library

### Core Chat Components

**Message Container:**
- Distinct treatment for user vs AI messages
- User messages: Aligned right, contained background with rounded corners (rounded-2xl)
- AI messages: Aligned left, minimal background or border treatment
- Avatar indicators for both user and AI
- Timestamp display below each message (text-xs, reduced opacity)

**Message Content:**
- Markdown rendering support with proper formatting
- Code blocks with syntax highlighting and copy button
- Links styled distinctively with underline on hover
- Padding: p-4 within message bubbles
- Line height: leading-relaxed for comfortable reading

**Input Area:**
- Multi-line textarea with auto-grow behavior (max 5 lines before scroll)
- Send button positioned at bottom-right of input
- Character/token counter (subtle, top-right)
- Disabled state when waiting for response
- Rounded container: rounded-xl with border treatment

**Loading States:**
- Animated typing indicator (3 animated dots) for AI responses
- Skeleton placeholder for streaming messages
- Subtle pulse animation on AI avatar during generation

### Navigation & Structure

**Header Bar:**
- App title/logo on left
- Conversation management (new chat button) on right
- Minimal height: h-16
- Border bottom separator

**Sidebar (if implementing conversation history):**
- Left-aligned, collapsible
- Width: w-64 when expanded
- Conversation list with timestamps
- Active conversation highlighted

### Interaction Elements

**Buttons:**
- Primary (Send): Solid background, rounded-lg, px-4 py-2
- Secondary (New Chat, Clear): Outline style with hover state
- Icon buttons: p-2, rounded-md
- All buttons: transition-all duration-200

**Scrolling Behavior:**
- Auto-scroll to bottom on new messages
- Smooth scroll behavior
- "Scroll to bottom" button appears when user scrolls up (fixed bottom-right)

### Empty States

**Initial Screen (no messages):**
- Centered content with welcoming message
- Suggested prompts/example queries (3-4 cards in grid)
- Each suggestion card: p-4, rounded-lg, border, hover state, cursor-pointer
- Clear call-to-action: "Start a conversation"

## Responsive Considerations

**Desktop (lg):**
- Max content width: max-w-3xl
- Sidebar visible by default (if implemented)
- Generous padding: px-8

**Tablet (md):**
- Max content width: max-w-2xl
- Sidebar toggleable
- Padding: px-6

**Mobile (base):**
- Full width with px-4
- Stack all elements vertically
- Hide sidebar by default
- Input area remains fixed at bottom

## Special Features

**Code Handling:**
- Code blocks with dark background treatment
- Copy button in top-right corner of code blocks
- Language label display
- Syntax highlighting enabled

**Message Actions:**
- Copy message button (appears on hover)
- Regenerate response button (for AI messages)
- Delete message option (subtle, on hover)

## Accessibility

- Focus states: ring-2 with offset for all interactive elements
- ARIA labels for icon buttons
- Keyboard navigation support (Enter to send, Shift+Enter for new line)
- High contrast text ratios throughout
- Screen reader friendly message structure

## Images

**No hero image required** - this is a functional chat interface.

**Potential imagery:**
- Empty state illustration (abstract, welcoming visual)
- Avatar placeholders for user and AI (simple icons or initials)
- All imagery should be minimal and non-distracting

## Animation Guidelines

**Minimal animations only:**
- Message fade-in: fade-in-up on new messages (duration-300)
- Typing indicator: gentle pulse animation
- Button hover states: subtle scale or background transitions
- Smooth scrolling for better UX
- NO complex scroll-triggered animations
- NO parallax effects