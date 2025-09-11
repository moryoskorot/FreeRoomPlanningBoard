# Detailed Requirements Specification

## Functional Requirements

### FR1: Data Management
- **FR1.1**: Application shall store all data in JSON format in memory
- **FR1.2**: Data structure shall include separate arrays for rooms and objects
- **FR1.3**: Each entity shall have unique identifier for internal tracking
- **FR1.4**: Data shall persist during user session but not between sessions

### FR2: Room Management
- **FR2.1**: Users shall be able to create new rooms via toolbar button
- **FR2.2**: Rooms shall have the following properties:
  - Name (string, user-editable)
  - X position (number, pixels from left)
  - Y position (number, pixels from top)
  - Width (number, pixels)
  - Height (number, pixels)
  - Rotation (number, degrees)
- **FR2.3**: Rooms shall be draggable to new positions with 10px grid snapping
- **FR2.4**: Rooms shall be visually distinct (white background)
- **FR2.5**: Rooms shall serve as containers but objects can exist outside rooms
- **FR2.6**: Rooms shall support edge-to-edge snapping with other objects

### FR3: Object Management
- **FR3.1**: Users shall be able to create new objects via toolbar button
- **FR3.2**: Objects shall have the following properties:
  - Name (string, user-editable)
  - X position (number, pixels from left)
  - Y position (number, pixels from top)
  - Width (number, pixels)
  - Height (number, pixels)
  - Rotation (number, degrees)
  - Color (hex string, user-selectable)
- **FR3.3**: Objects shall be draggable to new positions with 10px grid snapping
- **FR3.4**: Objects can be placed anywhere on canvas (inside or outside rooms)
- **FR3.5**: Objects shall support edge-to-edge snapping with rooms and other objects

### FR4: Selection and Property Editing
- **FR4.1**: Users shall be able to select rooms and objects by clicking
- **FR4.2**: Selected item properties shall appear in toolbar
- **FR4.3**: Users shall be able to edit selected item properties:
  - X position via number input
  - Y position via number input
  - Width via number input
  - Height via number input
  - Color via hex input (objects only)
- **FR4.4**: Color input shall include color picker functionality
- **FR4.5**: Property changes shall update immediately on canvas and JSON

### FR5: Drag and Drop
- **FR5.1**: All rooms and objects shall be draggable
- **FR5.2**: Drag operation shall update x,y coordinates in real-time
- **FR5.3**: Drag shall work with mouse events (mousedown, mousemove, mouseup)
- **FR5.4**: Visual feedback shall be provided during drag operations

### FR6: JSON Sidebar
- **FR6.1**: Sidebar shall display current data in formatted JSON
- **FR6.2**: JSON shall update in real-time as changes are made
- **FR6.3**: JSON shall be properly formatted and indented for readability
- **FR6.4**: Sidebar shall be toggleable or always visible

### FR7: Toolbar Interface
- **FR7.1**: Toolbar shall be fixed at top of application
- **FR7.2**: Toolbar shall contain:
  - "Add Room" button
  - "Add Object" button
  - Vertical separator (|)
  - Property editing controls for selected item (X, Y, W, H, Rotation, Color)
- **FR7.3**: Property controls shall only be visible when item is selected
- **FR7.4**: Color picker shall appear when color input is clicked
- **FR7.5**: Rotation input shall accept degree values (0-360)

### FR8: Object List Panel
- **FR8.1**: Left panel shall display list of all rooms and objects
- **FR8.2**: Each list item shall show color indicator, name, and dimensions/position
- **FR8.3**: Clicking list item shall select corresponding canvas element
- **FR8.4**: Selected item shall be highlighted in both list and canvas
- **FR8.5**: List shall scroll when content exceeds panel height
- **FR8.6**: Panel shall be resizable within defined constraints

### FR9: Grid and Snapping System
- **FR9.1**: Application shall implement 10px grid snapping for drag operations
- **FR9.2**: Grid snapping shall be configurable via snapGrid property in JSON
- **FR9.3**: Objects shall snap to grid positions during drag operations
- **FR9.4**: Edge-to-edge snapping shall override grid snapping when objects align
- **FR9.5**: Snapping shall calculate optimal positions to align object edges with room boundaries
- **FR9.6**: Manual position editing via toolbar shall bypass snapping constraints

## Non-Functional Requirements

### NFR1: User Interface
- **NFR1.1**: Application shall use #33FFFF as primary theme color
- **NFR1.2**: Canvas background shall be gray (#808080 or similar)
- **NFR1.3**: Rooms shall have white background (#FFFFFF)
- **NFR1.4**: Interface shall be responsive and work on desktop browsers
- **NFR1.5**: UI shall provide clear visual feedback for all interactions

### NFR2: Performance
- **NFR2.1**: Drag operations shall be smooth (60fps target)
- **NFR2.2**: JSON updates shall not cause visible lag
- **NFR2.3**: Application shall handle up to 50 rooms and 200 objects efficiently

### NFR3: Browser Compatibility
- **NFR3.1**: Application shall work on Chrome 90+
- **NFR3.2**: Application shall work on Firefox 88+
- **NFR3.3**: Application shall work on Safari 14+
- **NFR3.4**: Application shall work on Edge 90+

### NFR4: Code Quality
- **NFR4.1**: Code shall be modular and well-organized
- **NFR4.2**: Functions shall have single responsibility
- **NFR4.3**: Code shall include appropriate comments
- **NFR4.4**: No external libraries required (vanilla JavaScript)

## Data Model Specification

### Room Entity
```javascript
{
  id: string,        // Unique identifier (e.g., "room_" + timestamp)
  name: string,      // User-defined name (default: "Room X")
  x: number,         // X coordinate in pixels
  y: number,         // Y coordinate in pixels
  width: number,     // Width in pixels (default: 200)
  height: number,    // Height in pixels (default: 150)
  rotation: number   // Rotation in degrees (default: 0)
}
```

### Object Entity
```javascript
{
  id: string,        // Unique identifier (e.g., "obj_" + timestamp)
  name: string,      // User-defined name (default: "Object X")
  x: number,         // X coordinate in pixels
  y: number,         // Y coordinate in pixels
  width: number,     // Width in pixels (default: 50)
  height: number,    // Height in pixels (default: 50)
  rotation: number,  // Rotation in degrees (default: 0)
  color: string      // Hex color code (default: "#33FFFF")
}
```

### Application State
```javascript
{
  snapGrid: number,  // Grid snap size in pixels (default: 10)
  rooms: Room[],     // Array of room entities
  objects: Object[], // Array of object entities
  selectedId: string | null,  // ID of currently selected item
  selectedType: 'room' | 'object' | null  // Type of selected item
}
```

## User Interaction Flows

### Create Room Flow
1. User clicks "Add Room" button
2. System generates new room with default properties
3. Room appears on canvas at default position
4. Room is automatically selected
5. Property panel shows room properties
6. JSON sidebar updates to show new room

### Create Object Flow
1. User clicks "Add Object" button
2. System generates new object with default properties
3. Object appears on canvas at default position
4. Object is automatically selected
5. Property panel shows object properties (including color)
6. JSON sidebar updates to show new object

### Edit Properties Flow
1. User selects room or object by clicking
2. Property panel populates with current values
3. User modifies values in input fields
4. Changes apply immediately to canvas
5. JSON sidebar updates in real-time

### Drag and Drop Flow
1. User presses mouse down on room/object
2. System enters drag mode
3. Mouse move events update position
4. Visual feedback shows item following cursor
5. Mouse up ends drag operation
6. Final position updates data model
7. JSON sidebar reflects new coordinates

## Constraints and Assumptions

### Constraints
- No persistent storage (data lost on page refresh)
- Single-user application (no collaboration)
- Desktop-only interface (no mobile optimization required)
- No undo/redo functionality in initial version

### Assumptions
- Users have modern browsers with JavaScript enabled
- Canvas size is fixed (no infinite scrolling)
- Maximum reasonable number of entities (performance considerations)
- Users understand basic drag-and-drop interfaces

## Acceptance Criteria

### AC1: Basic Functionality
- [ ] Can create rooms and objects
- [ ] Can drag rooms and objects
- [ ] Can select and edit properties
- [ ] JSON sidebar shows current state

### AC2: User Interface
- [ ] Toolbar contains all required elements
- [ ] Color picker works for object colors
- [ ] Visual theme matches specifications
- [ ] Responsive layout works properly

### AC3: Data Integrity
- [ ] JSON structure matches specification
- [ ] Property changes reflect immediately
- [ ] Unique IDs generated for all entities
- [ ] No data corruption during operations

### AC4: User Experience
- [ ] Smooth drag and drop operations
- [ ] Clear visual feedback for all actions
- [ ] Intuitive property editing
- [ ] No unexpected application behavior

---

**Document Status**: Draft v1.0
**Last Updated**: [Current Date]
**Next Review**: Before development begins
