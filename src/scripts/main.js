/**
 * Main application class and state management
 * Free Room Planning Board - Core Application
 */

/**
 * Entity base class for rooms and objects
 */
class Entity {
  constructor(type, id, name, x, y, width, height, color = null, rotation = 0) {
    this.type = type;
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.rotation = rotation; // 0, 90, 180, 270
    this.created = new Date().toISOString();
    this.modified = new Date().toISOString();
  }

  /**
   * Update entity properties
   * @param {object} properties - Properties to update
   */
  update(properties) {
    Object.assign(this, properties);
    this.modified = new Date().toISOString();
  }

  /**
   * Get entity as JSON object
   * @returns {object} Entity data
   */
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      name: this.name,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      color: this.color,
      rotation: this.rotation,
      created: this.created,
      modified: this.modified
    };
  }

  /**
   * Get display dimensions based on rotation
   * @returns {object} Display width and height
   */
  getDisplayDimensions() {
    return Utils.getRotatedDimensions(this.width, this.height, this.rotation);
  }

  /**
   * Get entity bounds for collision detection
   * @returns {object} Bounds object {x, y, width, height}
   */
  getBounds() {
    const dimensions = this.getDisplayDimensions();
    return {
      x: this.x,
      y: this.y,
      width: dimensions.width,
      height: dimensions.height
    };
  }
}

/**
 * Room entity class
 */
class Room extends Entity {
  constructor(id, name, x, y, width, height, rotation = 0) {
    super('room', id, name, x, y, width, height, '#FFFFFF', rotation);
  }
}

/**
 * Object entity class
 */
class ObjectEntity extends Entity {
  constructor(id, name, x, y, width, height, color, rotation = 0) {
    super('object', id, name, x, y, width, height, color, rotation);
  }
}

/**
 * Application State Manager
 * Handles all application data and state changes
 */
class AppState {
  constructor() {
    this.rooms = [];
    this.objects = [];
    this.selectedId = null;
    this.selectedType = null;
    this.roomCounter = 0;
    this.objectCounter = 0;
    this.gridSize = 10;
    this.snapToGrid = true;
    this.events = Utils.createEventDispatcher();
    
    // Application settings
    this.settings = {
      canvasWidth: 800,
      canvasHeight: 600,
      defaultRoomWidth: 200,
      defaultRoomHeight: 150,
      defaultObjectWidth: 50,
      defaultObjectHeight: 50,
      snapTolerance: 5
    };
  }

  /**
   * Add event listener
   * @param {string} event - Event name
   * @param {function} callback - Callback function
   */
  on(event, callback) {
    this.events.on(event, callback);
  }

  /**
   * Remove event listener
   * @param {string} event - Event name
   * @param {function} callback - Callback function
   */
  off(event, callback) {
    this.events.off(event, callback);
  }

  /**
   * Emit event
   * @param {string} event - Event name
   * @param {any} data - Event data
   */
  emit(event, data) {
    this.events.emit(event, data);
  }

  /**
   * Add a new room
   * @param {object} properties - Room properties (optional)
   * @returns {Room} Created room
   */
  addRoom(properties = {}) {
    const id = Utils.generateId('room');
    const name = properties.name || Utils.generateEntityName('room', this.roomCounter);
    const x = this.snapToGrid ? 
      Utils.snapToGrid(properties.x ?? 50, this.gridSize) : 
      (properties.x ?? 50);
    const y = this.snapToGrid ? 
      Utils.snapToGrid(properties.y ?? 50, this.gridSize) : 
      (properties.y ?? 50);
    const width = properties.width ?? this.settings.defaultRoomWidth;
    const height = properties.height ?? this.settings.defaultRoomHeight;
    const rotation = properties.rotation ?? 0;

    const room = new Room(id, name, x, y, width, height, rotation);
    this.rooms.push(room);
    this.roomCounter++;

    this.emit('entity-created', { entity: room, type: 'room' });
    this.emit('state-changed', this.getState());
    
    return room;
  }

  /**
   * Add a new object
   * @param {object} properties - Object properties (optional)
   * @returns {ObjectEntity} Created object
   */
  addObject(properties = {}) {
    const id = Utils.generateId('object');
    const name = properties.name || Utils.generateEntityName('object', this.objectCounter);
    const x = this.snapToGrid ? 
      Utils.snapToGrid(properties.x ?? 100, this.gridSize) : 
      (properties.x ?? 100);
    const y = this.snapToGrid ? 
      Utils.snapToGrid(properties.y ?? 100, this.gridSize) : 
      (properties.y ?? 100);
    const width = properties.width ?? this.settings.defaultObjectWidth;
    const height = properties.height ?? this.settings.defaultObjectHeight;
    const color = properties.color ?? Utils.getRandomColor();
    const rotation = properties.rotation ?? 0;

    const object = new ObjectEntity(id, name, x, y, width, height, color, rotation);
    this.objects.push(object);
    this.objectCounter++;

    this.emit('entity-created', { entity: object, type: 'object' });
    this.emit('state-changed', this.getState());
    
    return object;
  }

  /**
   * Get entity by ID
   * @param {string} id - Entity ID
   * @returns {Entity|null} Found entity or null
   */
  getEntity(id) {
    const room = this.rooms.find(r => r.id === id);
    if (room) return room;
    
    const object = this.objects.find(o => o.id === id);
    if (object) return object;
    
    return null;
  }

  /**
   * Update entity properties
   * @param {string} id - Entity ID
   * @param {object} properties - Properties to update
   * @param {boolean} isDragOperation - Whether this is from a drag operation
   * @returns {boolean} Success status
   */
  updateEntity(id, properties, isDragOperation = false) {
    const entity = this.getEntity(id);
    if (!entity) return false;

    // Apply grid snapping only during drag operations, not manual input
    if (this.snapToGrid && isDragOperation) {
      if (properties.hasOwnProperty('x')) {
        properties.x = Utils.snapToGrid(properties.x, this.gridSize);
      }
      if (properties.hasOwnProperty('y')) {
        properties.y = Utils.snapToGrid(properties.y, this.gridSize);
      }
    }

    entity.update(properties);

    this.emit('entity-updated', { entity, properties });
    this.emit('state-changed', this.getState());
    
    return true;
  }

  /**
   * Delete entity by ID
   * @param {string} id - Entity ID
   * @returns {boolean} Success status
   */
  deleteEntity(id) {
    const roomIndex = this.rooms.findIndex(r => r.id === id);
    if (roomIndex !== -1) {
      const room = this.rooms[roomIndex];
      this.rooms.splice(roomIndex, 1);
      
      if (this.selectedId === id) {
        this.clearSelection();
      }
      
      this.emit('entity-deleted', { entity: room, type: 'room' });
      this.emit('state-changed', this.getState());
      return true;
    }

    const objectIndex = this.objects.findIndex(o => o.id === id);
    if (objectIndex !== -1) {
      const object = this.objects[objectIndex];
      this.objects.splice(objectIndex, 1);
      
      if (this.selectedId === id) {
        this.clearSelection();
      }
      
      this.emit('entity-deleted', { entity: object, type: 'object' });
      this.emit('state-changed', this.getState());
      return true;
    }

    return false;
  }

  /**
   * Select an entity
   * @param {string} id - Entity ID
   * @param {string} type - Entity type ('room' or 'object')
   */
  selectEntity(id, type) {
    const entity = this.getEntity(id);
    if (!entity) return;

    this.selectedId = id;
    this.selectedType = type;

    this.emit('entity-selected', { entity, id, type });
  }

  /**
   * Clear current selection
   */
  clearSelection() {
    const previousId = this.selectedId;
    const previousType = this.selectedType;
    
    this.selectedId = null;
    this.selectedType = null;

    this.emit('selection-cleared', { previousId, previousType });
  }

  /**
   * Get currently selected entity
   * @returns {Entity|null} Selected entity or null
   */
  getSelectedEntity() {
    return this.selectedId ? this.getEntity(this.selectedId) : null;
  }

  /**
   * Rotate entity by 90 degrees
   * @param {string} id - Entity ID
   * @returns {boolean} Success status
   */
  rotateEntity(id) {
    const entity = this.getEntity(id);
    if (!entity) return false;

    const newRotation = (entity.rotation + 90) % 360;
    
    // For 90-degree rotations, swap width and height
    if (newRotation === 90 || newRotation === 270) {
      // Swap dimensions
      const newWidth = entity.height;
      const newHeight = entity.width;
      
      entity.update({
        width: newWidth,
        height: newHeight,
        rotation: newRotation
      });
    } else {
      entity.update({ rotation: newRotation });
    }

    this.emit('entity-rotated', { entity, rotation: newRotation });
    this.emit('state-changed', this.getState());
    
    return true;
  }

  /**
   * Get all entities (rooms and objects combined)
   * @returns {Array} All entities
   */
  getAllEntities() {
    return [...this.rooms, ...this.objects];
  }

  /**
   * Get application state as JSON
   * @returns {object} Application state
   */
  getState() {
    return {
      rooms: this.rooms.map(room => room.toJSON()),
      objects: this.objects.map(object => object.toJSON()),
      settings: {
        gridSize: this.gridSize,
        snapToGrid: this.snapToGrid,
        ...this.settings
      },
      selection: {
        selectedId: this.selectedId,
        selectedType: this.selectedType
      },
      counters: {
        rooms: this.roomCounter,
        objects: this.objectCounter
      }
    };
  }

  /**
   * Load state from JSON
   * @param {object} state - State to load
   */
  loadState(state) {
    // Clear current state
    this.rooms = [];
    this.objects = [];
    this.clearSelection();

    // Load rooms
    if (state.rooms) {
      state.rooms.forEach(roomData => {
        const room = new Room(
          roomData.id,
          roomData.name,
          roomData.x,
          roomData.y,
          roomData.width,
          roomData.height,
          roomData.rotation || 0
        );
        room.created = roomData.created;
        room.modified = roomData.modified;
        this.rooms.push(room);
      });
    }

    // Load objects
    if (state.objects) {
      state.objects.forEach(objectData => {
        const object = new ObjectEntity(
          objectData.id,
          objectData.name,
          objectData.x,
          objectData.y,
          objectData.width,
          objectData.height,
          objectData.color,
          objectData.rotation || 0
        );
        object.created = objectData.created;
        object.modified = objectData.modified;
        this.objects.push(object);
      });
    }

    // Load settings
    if (state.settings) {
      Object.assign(this.settings, state.settings);
      this.gridSize = state.settings.gridSize || 10;
      this.snapToGrid = state.settings.snapToGrid !== false;
    }

    // Load counters
    if (state.counters) {
      this.roomCounter = state.counters.rooms || this.rooms.length;
      this.objectCounter = state.counters.objects || this.objects.length;
    }

    this.emit('state-loaded', state);
    this.emit('state-changed', this.getState());
  }

  /**
   * Reset application to initial state
   */
  reset() {
    this.rooms = [];
    this.objects = [];
    this.clearSelection();
    this.roomCounter = 0;
    this.objectCounter = 0;

    this.emit('app-reset');
    this.emit('state-changed', this.getState());
  }
}

/**
 * Main Application Class
 * Orchestrates all components and manages the application lifecycle
 */
class App {
  constructor() {
    this.state = new AppState();
    this.canvasManager = null;
    this.toolbarManager = null;
    this.sidebarManager = null;
    this.dragDropManager = null;
    
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    console.log('Initializing Free Room Planning Board...');
    
    try {
      // Initialize components (will be implemented in their respective files)
      this.initializeComponents();
      
      // Set up global event listeners
      this.setupGlobalEvents();
      
      // Load initial demo data (optional)
      this.loadDemoData();
      
      console.log('Application initialized successfully');
    } catch (error) {
      console.error('Failed to initialize application:', error);
    }
  }

  /**
   * Initialize all application components
   */
  initializeComponents() {
    // Initialize Canvas Manager
    const canvasElement = document.getElementById('canvas');
    if (canvasElement && window.CanvasManager) {
      this.canvasManager = new CanvasManager(this);
    }

    // Initialize Toolbar Manager
    const toolbarElement = document.getElementById('toolbar');
    if (toolbarElement && window.ToolbarManager) {
      this.toolbarManager = new ToolbarManager(this);
    }

    // Initialize Sidebar Manager
    const sidebarElement = document.getElementById('json-sidebar');
    if (sidebarElement && window.SidebarManager) {
      this.sidebarManager = new SidebarManager(this);
    }

    // Initialize Drag Drop Manager
    if (window.DragDropManager) {
      this.dragDropManager = new DragDropManager(this);
    }
  }

  /**
   * Set up global event listeners
   */
  setupGlobalEvents() {
    // Handle keyboard shortcuts
    document.addEventListener('keydown', (event) => {
      this.handleKeyboardShortcuts(event);
    });

    // Handle window resize
    window.addEventListener('resize', Utils.debounce(() => {
      this.handleWindowResize();
    }, 250));

    // Handle application errors
    window.addEventListener('error', (event) => {
      console.error('Application error:', event.error);
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });
  }

  /**
   * Handle keyboard shortcuts
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyboardShortcuts(event) {
    // Don't handle shortcuts when typing in inputs
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      return;
    }

    switch (event.key.toLowerCase()) {
      case 'r':
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.state.addRoom();
        }
        break;
      
      case 'o':
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.state.addObject();
        }
        break;
      
      case 'delete':
      case 'backspace':
        if (this.state.selectedId) {
          event.preventDefault();
          this.state.deleteEntity(this.state.selectedId);
        }
        break;
      
      case 'escape':
        event.preventDefault();
        this.state.clearSelection();
        break;
    }
  }

  /**
   * Handle window resize
   */
  handleWindowResize() {
    if (this.canvasManager && this.canvasManager.handleResize) {
      this.canvasManager.handleResize();
    }
  }

  /**
   * Load demo data for testing
   */
  loadDemoData() {
    // This is optional - can be removed for production
    // Uncomment to load some sample data
    /*
    this.state.addRoom({ 
      name: 'Living Room', 
      x: 100, 
      y: 100, 
      width: 250, 
      height: 180 
    });
    
    this.state.addObject({ 
      name: 'Sofa', 
      x: 130, 
      y: 130, 
      width: 80, 
      height: 40, 
      color: '#4ECDC4' 
    });
    */
  }

  /**
   * Get application instance
   * @returns {App} Application instance
   */
  static getInstance() {
    return window.app;
  }
}

// Export classes for global access
window.Entity = Entity;
window.Room = Room;
window.ObjectEntity = ObjectEntity;
window.AppState = AppState;
window.App = App;
