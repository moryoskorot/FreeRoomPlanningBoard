# Free Room Planning Board

A simple web application for organizing rooms and objects using drag-and-drop functionality with real-time JSON visualization.

> Currently not in active developement, its enough of an MVP for me for now so I see no need to add additional features

## 🚀 Live Demo

**[Try the application here: https://moryoskorot.github.io/FreeRoomPlanningBoard/](https://moryoskorot.github.io/FreeRoomPlanningBoard/)**

---

*This project was developed with the assistance of [Cline](https://cline.bot), an AI coding assistant.*

## Project Overview

This is an in-memory room planning application that allows users to create, organize, and manage rooms and objects within those rooms through an intuitive drag-and-drop interface. The application maintains all data in JSON format without requiring a database.

## Core Features

### Data Management
- **In-memory storage**: All data stored in JSON format during session
- **Real-time JSON view**: Sidebar displaying current data structure
- **Persistent state**: Data maintained throughout user session

### Room & Object Management
- **Rooms**: Container elements with position, dimensions, and rotation
- **Objects**: Draggable items that can be placed within or outside rooms
- **Properties**: All entities have name, position (x,y), dimensions (width,height), and rotation
- **Color customization**: Objects support hex color values with color picker
- **Object List**: Left panel displaying all rooms and objects for easy selection

### User Interface
- **Drag & Drop**: Primary interaction method for positioning elements
- **Toolbar**: Top navigation with creation tools and property editor
- **Sidebar**: JSON viewer for data inspection
- **Responsive design**: Clean, modern interface

## Technical Requirements

### Data Structure
```json
{
  "rooms": [
    {
      "id": "room_1",
      "name": "Living Room",
      "x": 100,
      "y": 100,
      "width": 300,
      "height": 200
    }
  ],
  "objects": [
    {
      "id": "obj_1",
      "name": "Sofa",
      "x": 150,
      "y": 150,
      "width": 100,
      "height": 50,
      "color": "#FF5733"
    }
  ]
}
```

### UI Specifications
- **Primary color**: #33FFFF (cyan theme)
- **Background**: Gray (#808080 or similar)
- **Rooms**: White background (#FFFFFF)
- **Objects**: User-defined colors with default fallback

### Toolbar Components
1. **Add Room** button
2. **Add Object** button
3. **Separator** line (|)
4. **Properties Panel** for selected item:
   - X position input
   - Y position input
   - Width input
   - Height input
   - Color input (hex) with color picker

## User Experience Flow

1. **Initial Load**: Empty canvas with toolbar and sidebar
2. **Add Room**: Click toolbar button to create new room
3. **Add Object**: Click toolbar button to create new object
4. **Select Item**: Click on room/object to view/edit properties
5. **Drag & Drop**: Move items by dragging
6. **Edit Properties**: Use toolbar inputs to modify selected item
7. **View Data**: Check sidebar for JSON representation

## File Structure

```
freeroomplanningboard/
├── README.md                 # Main project documentation
├── docs/                     # Additional documentation
│   ├── REQUIREMENTS.md       # Detailed requirements
│   ├── ARCHITECTURE.md       # Technical architecture
│   └── UI_DESIGN.md         # UI/UX specifications
├── src/                      # Source code (to be created)
│   ├── index.html           # Main HTML file
│   ├── styles/              # CSS files
│   │   └── main.css         # Main stylesheet
│   └── scripts/             # JavaScript files
│       ├── main.js          # Main application logic
│       ├── dragdrop.js      # Drag and drop functionality
│       ├── toolbar.js       # Toolbar management
│       └── sidebar.js       # JSON sidebar functionality
└── assets/                  # Static assets (if needed)
```

## Development Phases

### Phase 1: Foundation
- Set up basic HTML structure
- Implement core CSS styling
- Create data model and storage

### Phase 2: Core Functionality
- Implement room and object creation
- Add drag and drop capabilities
- Create toolbar functionality

### Phase 3: Advanced Features
- Property editing panel
- JSON sidebar viewer
- Color picker integration

### Phase 4: Polish
- UI refinements
- User experience improvements
- Testing and bug fixes

## Browser Compatibility

- Modern browsers supporting HTML5, CSS3, and ES6+
- No external dependencies initially
- Progressive enhancement approach

## Next Steps

1. Review and approve requirements
2. Create detailed technical documentation
3. Set up development environment
4. Begin implementation following phased approach

---

**Note**: This README will be updated throughout development to reflect current project state and any requirement changes.
