/**
 * Canvas Manager - Handles rendering and display of rooms and objects
 * Free Room Planning Board
 */

class CanvasManager {
  constructor(app) {
    this.app = app;
    this.appState = app.state;
    this.canvas = document.getElementById('canvas');
    this.entities = new Map(); // Store DOM elements by entity ID
    
    this.init();
  }

  /**
   * Initialize the canvas manager
   */
  init() {
    console.log('Initializing Canvas Manager...');
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initial render
    this.render();
  }

  /**
   * Set up event listeners for state changes
   */
  setupEventListeners() {
    // Listen for state changes
    this.appState.on('state-changed', () => {
      this.render();
    });

    // Listen for entity selection
    this.appState.on('entity-selected', (data) => {
      this.updateSelection(data.id);
    });

    // Listen for selection cleared
    this.appState.on('selection-cleared', () => {
      this.updateSelection(null);
    });

    // Listen for entity creation
    this.appState.on('entity-created', (data) => {
      this.renderEntity(data.entity);
    });

    // Listen for entity updates
    this.appState.on('entity-updated', (data) => {
      this.updateEntity(data.entity);
    });

    // Listen for entity deletion
    this.appState.on('entity-deleted', (data) => {
      this.removeEntity(data.entity.id);
    });

    // Canvas click handling for selection/deselection
    this.canvas.addEventListener('click', (event) => {
      this.handleCanvasClick(event);
    });
  }

  /**
   * Render all entities on the canvas
   */
  render() {
    // Clear existing entities
    this.clearCanvas();
    
    // Render rooms first (lower z-index)
    this.appState.rooms.forEach(room => {
      this.renderEntity(room);
    });
    
    // Render objects on top
    this.appState.objects.forEach(object => {
      this.renderEntity(object);
    });

    // Update selection state
    if (this.appState.selectedId) {
      this.updateSelection(this.appState.selectedId);
    }

    // Hide empty message if we have entities
    this.updateEmptyState();
  }

  /**
   * Render a single entity on the canvas
   * @param {Entity} entity - Entity to render
   */
  renderEntity(entity) {
    const element = this.createEntityElement(entity);
    this.canvas.appendChild(element);
    this.entities.set(entity.id, element);
  }

  /**
   * Create DOM element for an entity
   * @param {Entity} entity - Entity to create element for
   * @returns {HTMLElement} Created element
   */
  createEntityElement(entity) {
    const element = document.createElement('div');
    element.className = `entity ${entity.type}`;
    element.id = `entity-${entity.id}`;
    element.setAttribute('data-id', entity.id);
    element.setAttribute('data-entity-id', entity.id);
    element.setAttribute('data-entity-type', entity.type);
    element.setAttribute('tabindex', '0');
    element.setAttribute('role', 'button');
    element.setAttribute('aria-label', `${entity.type}: ${entity.name}`);

    // Get display dimensions (handles rotation)
    const dimensions = entity.getDisplayDimensions();
    
    // Set position and size
    element.style.left = `${entity.x}px`;
    element.style.top = `${entity.y}px`;
    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    // Set background color for objects
    if (entity.type === 'object' && entity.color) {
      element.style.backgroundColor = entity.color;
      
      // Adjust text color based on background
      if (Utils.isLightColor(entity.color)) {
        element.setAttribute('data-light-color', 'true');
      }
    }

    // Add rotation class for visual indicator
    if (entity.rotation > 0) {
      element.classList.add(`rotated-${entity.rotation}`);
    }

    // Create and add label
    const label = document.createElement('div');
    label.className = 'entity-label';
    label.textContent = entity.name;
    element.appendChild(label);

    // Add event listeners
    this.addEntityEventListeners(element, entity);

    return element;
  }

  /**
   * Add event listeners to an entity element
   * @param {HTMLElement} element - Entity DOM element
   * @param {Entity} entity - Entity data
   */
  addEntityEventListeners(element, entity) {
    // Click to select
    element.addEventListener('click', (event) => {
      event.stopPropagation();
      this.selectEntity(entity.id, entity.type);
    });

    // Keyboard navigation
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.selectEntity(entity.id, entity.type);
      }
    });

    // Double-click to edit name (future feature)
    element.addEventListener('dblclick', (event) => {
      event.stopPropagation();
      // TODO: Implement inline name editing
    });
  }

  /**
   * Update an existing entity element
   * @param {Entity} entity - Updated entity
   */
  updateEntity(entity) {
    const element = this.entities.get(entity.id);
    if (!element) return;

    // Get display dimensions
    const dimensions = entity.getDisplayDimensions();
    
    // Update position and size
    element.style.left = `${entity.x}px`;
    element.style.top = `${entity.y}px`;
    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    // Update background color for objects
    if (entity.type === 'object' && entity.color) {
      element.style.backgroundColor = entity.color;
      
      // Update text color
      if (Utils.isLightColor(entity.color)) {
        element.setAttribute('data-light-color', 'true');
      } else {
        element.removeAttribute('data-light-color');
      }
    }

    // Update rotation class
    element.className = `entity ${entity.type}`;
    if (entity.rotation > 0) {
      element.classList.add(`rotated-${entity.rotation}`);
    }

    // Update label
    const label = element.querySelector('.entity-label');
    if (label) {
      label.textContent = entity.name;
    }

    // Update ARIA label
    element.setAttribute('aria-label', `${entity.type}: ${entity.name}`);
  }

  /**
   * Remove an entity element from the canvas
   * @param {string} entityId - ID of entity to remove
   */
  removeEntity(entityId) {
    const element = this.entities.get(entityId);
    if (element) {
      // Add deletion animation
      element.classList.add('deleting');
      
      // Remove after animation completes
      setTimeout(() => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
        this.entities.delete(entityId);
        this.updateEmptyState();
      }, 200);
    }
  }

  /**
   * Select an entity
   * @param {string} entityId - ID of entity to select
   * @param {string} entityType - Type of entity
   */
  selectEntity(entityId, entityType) {
    this.appState.selectEntity(entityId, entityType);
  }

  /**
   * Update selection visual state
   * @param {string|null} selectedId - ID of selected entity or null
   */
  updateSelection(selectedId) {
    // Remove selection from all entities
    this.entities.forEach((element) => {
      element.classList.remove('selected');
      element.setAttribute('aria-selected', 'false');
    });

    // Add selection to current entity
    if (selectedId) {
      const element = this.entities.get(selectedId);
      if (element) {
        element.classList.add('selected');
        element.setAttribute('aria-selected', 'true');
        element.focus();
      }
    }
  }

  /**
   * Handle canvas click for deselection
   * @param {MouseEvent} event - Click event
   */
  handleCanvasClick(event) {
    // Only deselect if clicking on the canvas itself, not on entities
    if (event.target === this.canvas) {
      this.appState.clearSelection();
    }
  }

  /**
   * Clear all entities from canvas
   */
  clearCanvas() {
    this.entities.forEach((element) => {
      if (element.parentNode) {
        element.parentNode.removeChild(element);
      }
    });
    this.entities.clear();
  }

  /**
   * Update empty state message visibility
   */
  updateEmptyState() {
    const message = this.canvas.querySelector('.canvas-message');
    const hasEntities = this.entities.size > 0;
    
    if (message) {
      message.style.display = hasEntities ? 'none' : 'block';
    }
  }

  /**
   * Get entity element by ID
   * @param {string} entityId - Entity ID
   * @returns {HTMLElement|null} Entity element
   */
  getEntityElement(entityId) {
    return this.entities.get(entityId) || null;
  }

  /**
   * Get entity at position
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {string|null} Entity ID at position
   */
  getEntityAtPosition(x, y) {
    const element = document.elementFromPoint(x, y);
    if (element && element.hasAttribute('data-entity-id')) {
      return element.getAttribute('data-entity-id');
    }
    return null;
  }

  /**
   * Handle window resize
   */
  handleResize() {
    // Update canvas dimensions if needed
    // Currently not needed as we use CSS for responsive layout
  }

  /**
   * Add visual feedback for dragging
   * @param {string} entityId - Entity being dragged
   * @param {boolean} isDragging - Whether entity is being dragged
   */
  setDragState(entityId, isDragging) {
    const element = this.entities.get(entityId);
    if (element) {
      if (isDragging) {
        element.classList.add('dragging');
      } else {
        element.classList.remove('dragging');
      }
    }
  }

  /**
   * Get canvas bounds for boundary checking
   * @returns {object} Canvas bounds {width, height}
   */
  getCanvasBounds() {
    const rect = this.canvas.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height
    };
  }

  /**
   * Validate entity position within canvas bounds
   * @param {Entity} entity - Entity to validate
   * @returns {object} Validated position {x, y}
   */
  validatePosition(entity) {
    const bounds = this.getCanvasBounds();
    const dimensions = entity.getDisplayDimensions();
    
    const maxX = bounds.width - dimensions.width;
    const maxY = bounds.height - dimensions.height;
    
    return {
      x: Utils.clamp(entity.x, 0, Math.max(0, maxX)),
      y: Utils.clamp(entity.y, 0, Math.max(0, maxY))
    };
  }
}

// Export for global access
window.CanvasManager = CanvasManager;
