# UI/UX Design Specifications

## Design Philosophy

The Free Room Planning Board follows a **clean, minimal, and functional design** approach that prioritizes usability and clarity. The interface should feel intuitive to users familiar with basic design or drawing applications.

## Visual Design System

### Color Palette

#### Primary Colors
- **Primary Accent**: `#33FFFF` (Cyan) - Used for highlights, selections, and interactive elements
- **Canvas Background**: `#808080` (Medium Gray) - Provides neutral background for the work area
- **Room Background**: `#FFFFFF` (White) - Makes rooms clearly distinguishable from canvas
- **Text Primary**: `#333333` (Dark Gray) - Main text color for readability

#### Secondary Colors
- **Border Default**: `#CCCCCC` (Light Gray) - Subtle borders for UI elements
- **Border Selected**: `#33FFFF` (Primary Cyan) - Highlighted borders for selected items
- **Background Light**: `#F8F9FA` (Off-White) - Toolbar and sidebar backgrounds
- **Text Secondary**: `#666666` (Medium Gray) - Less prominent text

#### Semantic Colors
- **Success**: `#28A745` (Green) - Success states and confirmations
- **Warning**: `#FFC107` (Yellow) - Warning states
- **Error**: `#DC3545` (Red) - Error states and validation

### Typography

#### Font Stack
```css
font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
```

#### Font Sizes
- **Large Text**: 16px - Primary headings, button text
- **Medium Text**: 14px - Body text, labels
- **Small Text**: 12px - Helper text, JSON display
- **Input Text**: 14px - Form inputs

#### Font Weights
- **Bold**: 600 - Headings, emphasized text
- **Medium**: 500 - Button text, labels
- **Regular**: 400 - Body text, inputs

### Spacing System

#### Base Unit: 8px
- **XS**: 4px (0.5 units)
- **SM**: 8px (1 unit)
- **MD**: 16px (2 units)
- **LG**: 24px (3 units)
- **XL**: 32px (4 units)
- **XXL**: 48px (6 units)

## Layout Structure

### Overall Layout
```
┌─────────────────────────────────────────────────────┐
│                    TOOLBAR                          │
├─────────────────────────────┬───────────────────────┤
│                             │                       │
│                             │                       │
│         CANVAS              │       SIDEBAR         │
│         AREA                │     (JSON VIEW)       │
│                             │                       │
│                             │                       │
└─────────────────────────────┴───────────────────────┘
```

### Dimensions
- **Toolbar Height**: 60px (fixed)
- **Sidebar Width**: 300px (resizable, min: 250px, max: 400px)
- **Canvas Area**: Remaining space (flexible)
- **Minimum App Width**: 800px
- **Minimum App Height**: 600px

## Component Specifications

### 1. Toolbar Design

#### Layout
```
┌─────────────────────────────────────────────────────┐
│ [Add Room] [Add Object] │ X: [___] Y: [___] W: [___] │
│                         │ H: [___] Color: [■] [▼]   │
└─────────────────────────────────────────────────────┘
```

#### Button Specifications
- **Size**: 120px × 36px
- **Border Radius**: 4px
- **Background**: `#33FFFF` with 10% opacity
- **Border**: 1px solid `#33FFFF`
- **Text Color**: `#333333`
- **Hover State**: Solid `#33FFFF` background, white text

#### Property Panel
- **Input Fields**: 60px wide × 32px high
- **Label Style**: 12px, medium weight, above inputs
- **Color Input**: 40px × 32px with color preview
- **Color Picker**: Dropdown with standard color palette

### 2. Canvas Design

#### Canvas Container
- **Background**: `#808080`
- **Border**: 1px solid `#CCCCCC`
- **Minimum Size**: 500px × 400px
- **Scroll**: Auto (when content exceeds bounds)

#### Room Visual Design
```css
.room {
  background: #FFFFFF;
  border: 2px solid #CCCCCC;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.room.selected {
  border-color: #33FFFF;
  box-shadow: 0 0 0 2px rgba(51, 255, 255, 0.2);
}
```

#### Object Visual Design
```css
.object {
  background: var(--object-color); /* User-defined */
  border: 2px solid rgba(0,0,0,0.2);
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.object.selected {
  border-color: #33FFFF;
  box-shadow: 0 0 0 2px rgba(51, 255, 255, 0.3);
}
```

#### Entity Labels
- **Position**: Center of entity
- **Font**: 14px, medium weight
- **Color**: High contrast (black or white based on background)
- **Truncation**: Ellipsis if text exceeds entity width

### 3. Sidebar Design

#### JSON Display
```css
.json-sidebar {
  background: #F8F9FA;
  border-left: 1px solid #CCCCCC;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  line-height: 1.4;
  padding: 16px;
}
```

#### JSON Formatting
- **Indentation**: 2 spaces per level
- **Syntax Highlighting**: 
  - Keys: `#0066CC` (Blue)
  - Strings: `#008000` (Green)
  - Numbers: `#FF6600` (Orange)
  - Brackets/Braces: `#333333` (Dark Gray)

## Interaction Design

### Hover States

#### Buttons
- **Background**: Transition to solid primary color
- **Text**: Change to white
- **Duration**: 150ms ease-in-out

#### Canvas Elements
- **Cursor**: Change to move cursor
- **Brightness**: Slight increase (filter: brightness(1.05))

### Selection States

#### Visual Feedback
- **Border**: Change to primary color (`#33FFFF`)
- **Glow**: Subtle box-shadow with primary color
- **Toolbar**: Property panel becomes visible/populated

### Drag States

#### During Drag
- **Opacity**: Reduce to 0.8
- **Z-index**: Increase to ensure top layer
- **Cursor**: "grabbing" cursor
- **Shadow**: Increase shadow for lift effect

#### Drop Zones
- **Highlight**: Subtle background color change
- **Border**: Dashed primary color border

## Responsive Behavior

### Sidebar Resizing
- **Handle**: 4px wide resize handle on left edge
- **Cursor**: "col-resize" when hovering handle
- **Constraints**: Min 250px, Max 400px
- **Smooth**: Transition animations for resize

### Toolbar Adaptation
- **Narrow Screens**: Stack property inputs in two rows
- **Wide Screens**: Single row layout
- **Breakpoint**: 1024px width

## Accessibility

### Keyboard Navigation
- **Tab Order**: Toolbar buttons → Property inputs → Canvas elements
- **Focus Indicators**: Clear outline on focused elements
- **Shortcuts**: 
  - `R` - Add Room
  - `O` - Add Object
  - `Delete` - Remove selected item

### Screen Reader Support
- **ARIA Labels**: All interactive elements
- **Role Attributes**: Proper semantic roles
- **Alt Text**: Descriptive text for visual elements

### Color Contrast
- **Minimum Ratio**: 4.5:1 for normal text
- **Enhanced Ratio**: 7:1 for small text
- **Color Independence**: No information conveyed by color alone

## Animation & Transitions

### Smooth Interactions
```css
.transition-standard {
  transition: all 150ms ease-in-out;
}

.transition-bounce {
  transition: transform 200ms cubic-bezier(0.68, -0.55, 0.265, 1.55);
}
```

### Micro-animations
- **Button Click**: Brief scale down (0.95) then back
- **Selection**: Gentle pulse of selection border
- **Creation**: Slight bounce-in effect for new entities

## Error States & Feedback

### Validation Errors
- **Input Border**: Red color (`#DC3545`)
- **Error Message**: Small red text below input
- **Icon**: Warning icon next to invalid field

### Success Feedback
- **Brief Highlight**: Green border flash for successful actions
- **Toast Notifications**: For major actions (create, delete)

## Mobile Considerations (Future)

While initial version is desktop-only, design should consider:
- **Touch Targets**: Minimum 44px × 44px
- **Gesture Support**: Pinch-to-zoom, touch drag
- **Responsive Layout**: Collapsible sidebar, stacked toolbar

## Design Tokens (CSS Variables)

```css
:root {
  /* Colors */
  --color-primary: #33FFFF;
  --color-canvas-bg: #808080;
  --color-room-bg: #FFFFFF;
  --color-text-primary: #333333;
  --color-text-secondary: #666666;
  --color-border: #CCCCCC;
  --color-bg-light: #F8F9FA;
  
  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  
  /* Typography */
  --font-size-sm: 12px;
  --font-size-md: 14px;
  --font-size-lg: 16px;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 600;
  
  /* Layout */
  --toolbar-height: 60px;
  --sidebar-width: 300px;
  --border-radius: 4px;
  
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
  --shadow-md: 0 2px 4px rgba(0,0,0,0.1);
  --shadow-lg: 0 4px 8px rgba(0,0,0,0.15);
  
  /* Transitions */
  --transition-fast: 150ms ease-in-out;
  --transition-bounce: 200ms cubic-bezier(0.68, -0.55, 0.265, 1.55);
}
```

## Design Mockups & Wireframes

### Initial State
```
┌─────────────────────────────────────────────────────┐
│ [Add Room] [Add Object] │ (No item selected)        │
├─────────────────────────┬───────────────────────────┤
│                         │ {                         │
│    Empty gray canvas    │   "rooms": [],            │
│    with subtle          │   "objects": []           │
│    "Drop items here"    │ }                         │
│    message              │                           │
│                         │                           │
└─────────────────────────┴───────────────────────────┘
```

### With Content
```
┌─────────────────────────────────────────────────────┐
│ [Add Room] [Add Object] │ X: 100 Y: 50 W: 200 H: 150│
├─────────────────────────┬───────────────────────────┤
│  ┌─────────────────┐    │ {                         │
│  │   Living Room   │    │   "rooms": [              │
│  │     (white)     │    │     {                     │
│  │  ┌─────┐        │    │       "id": "room_1",     │
│  │  │Sofa │        │    │       "name": "Living..   │
│  │  │(blu)│        │    │       "x": 100,           │
│  │  └─────┘        │    │       "y": 50,            │
│  └─────────────────┘    │       "width": 200,       │
│                         │       "height": 150       │
│                         │     }                     │
└─────────────────────────┴───────────────────────────┘
```

---

**Document Status**: Draft v1.0
**Design Review**: Pending
**Ready for Implementation**: After approval
