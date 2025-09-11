# Technical Architecture

## System Overview

The Free Room Planning Board is a client-side web application built with vanilla HTML, CSS, and JavaScript. The architecture follows a modular design pattern with clear separation of concerns between data management, UI rendering, and user interactions.

## Architecture Principles

### Single Page Application (SPA)
- All functionality contained within a single HTML page
- Dynamic content updates without page reloads
- Client-side state management

### Model-View-Controller (MVC) Pattern
- **Model**: Data structures and business logic
- **View**: DOM manipulation and rendering
- **Controller**: Event handling and user interactions

### Component-Based Design
- Modular JavaScript components
- Clear interfaces between components
- Reusable and maintainable code structure

## Core Components

### 1. Data Layer (`main.js`)
```javascript
// Application State Manager
class AppState {
  constructor() {
    this.rooms = [];
    this.objects = [];
    this.selectedId = null;
    this.selectedType = null;
  }
  
  // State management methods
  addRoom(room) { ... }
  addObject(object) { ... }
  updateEntity(id, type, properties) { ... }
  selectEntity(id, type) { ... }
  getState() { ... }
}
```

**Responsibilities:**
- Manage application state
- Provide data access methods
- Emit change events
- Validate data integrity

### 2. Canvas Component (`canvas.js`)
```javascript
// Canvas Manager
class CanvasManager {
  constructor(containerElement, appState) {
    this.container = containerElement;
    this.appState = appState;
    this.dragState = null;
  }
  
  // Rendering methods
  render() { ... }
  renderRoom(room) { ... }
  renderObject(object) { ... }
  updateSelection(selectedId, selectedType) { ... }
}
```

**Responsibilities:**
- Render rooms and objects on canvas
- Handle visual updates
- Manage selection states
- Coordinate with drag-drop system

### 3. Drag and Drop System (`dragdrop.js`)
```javascript
// Drag and Drop Manager
class DragDropManager {
  constructor(canvasManager, appState) {
    this.canvas = canvasManager;
    this.appState = appState;
    this.isDragging = false;
    this.dragTarget = null;
  }
  
  // Event handlers
  onMouseDown(event) { ... }
  onMouseMove(event) { ... }
  onMouseUp(event) { ... }
}
```

**Responsibilities:**
- Handle mouse events for dragging
- Calculate position updates
- Provide visual feedback during drag
- Update data model on drag completion

### 4. Toolbar Component (`toolbar.js`)
```javascript
// Toolbar Manager
class ToolbarManager {
  constructor(toolbarElement, appState) {
    this.toolbar = toolbarElement;
    this.appState = appState;
    this.propertyPanel = null;
  }
  
  // UI methods
  setupEventListeners() { ... }
  updatePropertyPanel(entity) { ... }
  onAddRoom() { ... }
  onAddObject() { ... }
}
```

**Responsibilities:**
- Manage toolbar buttons and controls
- Handle property editing interface
- Coordinate entity creation
- Update UI based on selection

### 5. Sidebar Component (`sidebar.js`)
```javascript
// JSON Sidebar Manager
class SidebarManager {
  constructor(sidebarElement, appState) {
    this.sidebar = sidebarElement;
    this.appState = appState;
  }
  
  // Display methods
  updateJSON() { ... }
  formatJSON(data) { ... }
  toggle() { ... }
}
```

**Responsibilities:**
- Display formatted JSON data
- Update in real-time with state changes
- Provide toggle functionality
- Handle JSON formatting and syntax highlighting

## Data Flow Architecture

### State Management Flow
```
User Action → Controller → State Update → View Update → DOM Render
```

### Event Flow
```
DOM Event → Event Handler → Business Logic → State Change → UI Update
```

### Drag and Drop Flow
```
mousedown → dragStart → mousemove → dragUpdate → mouseup → dragEnd → stateUpdate
```

## File Structure and Organization

```
src/
├── index.html              # Main HTML structure
├── styles/
│   ├── main.css           # Core styles and layout
│   ├── toolbar.css        # Toolbar-specific styles
│   ├── canvas.css         # Canvas and entity styles
│   └── sidebar.css        # Sidebar styles
└── scripts/
    ├── main.js            # Application entry point and state management
    ├── canvas.js          # Canvas rendering and management
    ├── dragdrop.js        # Drag and drop functionality
    ├── toolbar.js         # Toolbar and property panel
    ├── sidebar.js         # JSON sidebar functionality
    └── utils.js           # Utility functions and helpers
```

## Class Relationships

```
AppState (central state)
    ↓
CanvasManager ← DragDropManager
    ↓              ↓
ToolbarManager → PropertyPanel
    ↓
SidebarManager
```

## Event System

### Custom Events
- `state-changed`: Fired when application state updates
- `entity-selected`: Fired when room/object is selected
- `entity-moved`: Fired when drag operation completes
- `entity-created`: Fired when new room/object is added

### Event Listeners
```javascript
// State change listeners
appState.addEventListener('state-changed', () => {
  canvasManager.render();
  sidebarManager.updateJSON();
});

// Selection listeners
appState.addEventListener('entity-selected', (event) => {
  toolbarManager.updatePropertyPanel(event.detail);
  canvasManager.updateSelection(event.detail.id, event.detail.type);
});
```

## Styling Architecture

### CSS Organization
- **main.css**: Global styles, layout, and theme
- **toolbar.css**: Toolbar and property panel styles
- **canvas.css**: Canvas, room, and object styles
- **sidebar.css**: JSON sidebar and formatting styles

### CSS Custom Properties (Variables)
```css
:root {
  --primary-color: #33FFFF;
  --background-gray: #808080;
  --room-background: #FFFFFF;
  --border-color: #CCCCCC;
  --selected-border: var(--primary-color);
  --toolbar-height: 60px;
  --sidebar-width: 300px;
}
```

### Responsive Design
- Fixed toolbar at top
- Flexible canvas area
- Resizable sidebar
- Minimum width constraints

## Performance Considerations

### Rendering Optimization
- Virtual DOM concepts for efficient updates
- Selective re-rendering of changed entities
- Debounced drag updates during mouse move

### Memory Management
- Event listener cleanup
- Efficient data structures
- Minimal DOM queries

### Browser Compatibility
- Modern JavaScript features (ES6+)
- CSS Grid and Flexbox for layout
- Native drag and drop APIs avoided (custom implementation)

## Security Considerations

### Input Validation
- Sanitize user input for entity names
- Validate numeric inputs for positions/dimensions
- Prevent XSS through proper DOM manipulation

### Data Integrity
- Type checking for all data operations
- Boundary validation for positions and dimensions
- Unique ID generation to prevent conflicts

## Error Handling

### Error Boundaries
- Try-catch blocks around critical operations
- Graceful degradation for unsupported features
- User-friendly error messages

### Validation
- Input validation at UI level
- Data model validation before state updates
- Canvas boundary checking for positions

## Testing Strategy

### Unit Testing
- Individual component testing
- Data model testing
- Utility function testing

### Integration Testing
- Component interaction testing
- Event system testing
- State management testing

### User Testing
- Drag and drop functionality
- Property editing workflows
- JSON data accuracy

## Deployment Considerations

### Build Process
- No build tools required (vanilla implementation)
- File concatenation for production (optional)
- CSS/JS minification (optional)

### Browser Requirements
- Modern browsers with ES6+ support
- Local file system access for development
- Web server for production deployment

## Extension Points

### Future Enhancements
- Save/load functionality
- Undo/redo system
- Multi-selection support
- Snap-to-grid functionality
- Export capabilities

### Plugin Architecture
- Event-driven plugin system
- Custom entity types
- Additional toolbar tools
- Import/export formats

---

**Document Status**: Draft v1.0
**Architecture Review**: Pending
**Implementation Ready**: After review approval
