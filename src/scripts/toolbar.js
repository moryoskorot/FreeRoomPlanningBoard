/**
 * Toolbar Manager - Handles toolbar interactions and property editing
 * Free Room Planning Board
 */

class ToolbarManager {
  constructor(app) {
    this.app = app;
    this.appState = app.state;
    this.toolbar = document.getElementById('toolbar');
    this.propertyPanel = null;
    this.currentEntity = null;
    this.isUpdatingInputs = false; // Prevent circular updates
    
    this.init();
  }

  /**
   * Initialize the toolbar manager
   */
  init() {
    console.log('Initializing Toolbar Manager...');
    
    // Get DOM elements
    this.propertyPanel = this.toolbar.querySelector('.toolbar-properties');
    this.addRoomBtn = document.getElementById('add-room-btn');
    this.addObjectBtn = document.getElementById('add-object-btn');
    this.rotateBtn = document.getElementById('rotate-btn');
    
    // Property inputs
    this.propX = document.getElementById('prop-x');
    this.propY = document.getElementById('prop-y');
    this.propWidth = document.getElementById('prop-width');
    this.propHeight = document.getElementById('prop-height');
    this.propColor = document.getElementById('prop-color');
    this.propColorPicker = document.getElementById('prop-color-picker');
    this.propName = document.getElementById('prop-name');
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initial state
    this.updatePropertyPanel();
  }

  /**
   * Set up event listeners
   */
  setupEventListeners() {
    // Button event listeners
    this.addRoomBtn.addEventListener('click', () => {
      this.addRoom();
    });

    this.addObjectBtn.addEventListener('click', () => {
      this.addObject();
    });

    this.rotateBtn.addEventListener('click', () => {
      this.rotateSelected();
    });

    // Property input event listeners
    this.setupPropertyInputListeners();

    // State change listeners
    this.appState.on('entity-selected', (data) => {
      this.currentEntity = data.entity;
      this.updatePropertyPanel();
    });

    this.appState.on('selection-cleared', () => {
      this.currentEntity = null;
      this.updatePropertyPanel();
    });

    this.appState.on('entity-updated', (data) => {
      if (this.currentEntity && this.currentEntity.id === data.entity.id) {
        this.currentEntity = data.entity;
        this.updatePropertyInputs();
      }
    });
  }

  /**
   * Set up property input event listeners
   */
  setupPropertyInputListeners() {
    // Position inputs
    this.propX.addEventListener('input', Utils.debounce(() => {
      this.updateEntityProperty('x', this.propX.value);
    }, 300));

    this.propY.addEventListener('input', Utils.debounce(() => {
      this.updateEntityProperty('y', this.propY.value);
    }, 300));

    // Size inputs
    this.propWidth.addEventListener('input', Utils.debounce(() => {
      this.updateEntityProperty('width', this.propWidth.value);
    }, 300));

    this.propHeight.addEventListener('input', Utils.debounce(() => {
      this.updateEntityProperty('height', this.propHeight.value);
    }, 300));

    // Color inputs
    this.propColor.addEventListener('input', Utils.debounce(() => {
      this.updateEntityColor(this.propColor.value);
    }, 300));

    this.propColorPicker.addEventListener('input', () => {
      this.updateEntityColor(this.propColorPicker.value);
    });

    // Name input
    this.propName.addEventListener('input', Utils.debounce(() => {
      this.updateEntityProperty('name', this.propName.value);
    }, 500));

    // Add blur handlers for immediate updates
    [this.propX, this.propY, this.propWidth, this.propHeight].forEach(input => {
      input.addEventListener('blur', () => {
        this.validateAndUpdateNumericInput(input);
      });
    });

    this.propColor.addEventListener('blur', () => {
      this.validateAndUpdateColorInput();
    });
  }

  /**
   * Add a new room
   */
  addRoom() {
    console.log('Adding new room...');
    
    // Create room with default positioning
    const room = this.appState.addRoom({
      x: 50 + (this.appState.roomCounter * 20), // Offset new rooms
      y: 50 + (this.appState.roomCounter * 20)
    });

    // Select the new room
    this.appState.selectEntity(room.id, 'room');
    
    // Add visual feedback
    this.addRoomBtn.classList.add('loading');
    setTimeout(() => {
      this.addRoomBtn.classList.remove('loading');
    }, 300);
  }

  /**
   * Add a new object
   */
  addObject() {
    console.log('Adding new object...');
    
    // Create object with default positioning
    const object = this.appState.addObject({
      x: 100 + (this.appState.objectCounter * 15), // Offset new objects
      y: 100 + (this.appState.objectCounter * 15)
    });

    // Select the new object
    this.appState.selectEntity(object.id, 'object');
    
    // Add visual feedback
    this.addObjectBtn.classList.add('loading');
    setTimeout(() => {
      this.addObjectBtn.classList.remove('loading');
    }, 300);
  }

  /**
   * Rotate the currently selected entity
   */
  rotateSelected() {
    if (!this.currentEntity) return;
    
    console.log('Rotating entity:', this.currentEntity.id);
    
    this.appState.rotateEntity(this.currentEntity.id);
    
    // Add visual feedback
    this.rotateBtn.classList.add('loading');
    setTimeout(() => {
      this.rotateBtn.classList.remove('loading');
    }, 200);
  }

  /**
   * Update entity property
   * @param {string} property - Property name
   * @param {any} value - New value
   */
  updateEntityProperty(property, value) {
    if (!this.currentEntity || this.isUpdatingInputs) return;

    let processedValue = value;

    // Validate numeric properties
    if (['x', 'y', 'width', 'height'].includes(property)) {
      const validation = Utils.validateNumericInput(
        value, 
        property === 'width' || property === 'height' ? 10 : 0
      );
      
      if (!validation.isValid) {
        this.showValidationError(property, validation.error);
        return;
      }
      
      processedValue = validation.value;
      this.clearValidationError(property);
    }

    // Update entity
    this.appState.updateEntity(this.currentEntity.id, {
      [property]: processedValue
    });
  }

  /**
   * Update entity color
   * @param {string} color - New color value
   */
  updateEntityColor(color) {
    if (!this.currentEntity || this.currentEntity.type !== 'object' || this.isUpdatingInputs) {
      return;
    }

    // Validate hex color
    if (!Utils.isValidHexColor(color)) {
      this.showValidationError('color', 'Invalid hex color format');
      return;
    }

    this.clearValidationError('color');

    // Update both color inputs
    this.isUpdatingInputs = true;
    this.propColor.value = color;
    this.propColorPicker.value = color;
    this.isUpdatingInputs = false;

    // Update entity
    this.appState.updateEntity(this.currentEntity.id, { color });
  }

  /**
   * Validate and update numeric input
   * @param {HTMLInputElement} input - Input element
   */
  validateAndUpdateNumericInput(input) {
    const property = input.id.replace('prop-', '');
    const minValue = property === 'width' || property === 'height' ? 10 : 0;
    
    const validation = Utils.validateNumericInput(input.value, minValue);
    
    if (validation.isValid) {
      this.updateEntityProperty(property, validation.value);
    } else {
      this.showValidationError(property, validation.error);
      // Reset to current entity value
      if (this.currentEntity) {
        input.value = this.currentEntity[property];
      }
    }
  }

  /**
   * Validate and update color input
   */
  validateAndUpdateColorInput() {
    const color = this.propColor.value;
    
    if (color && !Utils.isValidHexColor(color)) {
      this.showValidationError('color', 'Invalid hex color format');
      // Reset to current entity value
      if (this.currentEntity && this.currentEntity.color) {
        this.propColor.value = this.currentEntity.color;
      }
    } else if (color) {
      this.updateEntityColor(color);
    }
  }

  /**
   * Update property panel based on current selection
   */
  updatePropertyPanel() {
    if (this.currentEntity) {
      this.propertyPanel.classList.add('active');
      this.updatePropertyInputs();
      this.rotateBtn.disabled = false;
    } else {
      this.propertyPanel.classList.remove('active');
      this.clearPropertyInputs();
      this.rotateBtn.disabled = true;
    }
  }

  /**
   * Update property input values
   */
  updatePropertyInputs() {
    if (!this.currentEntity || this.isUpdatingInputs) return;

    this.isUpdatingInputs = true;

    // Update position and size inputs
    this.propX.value = this.currentEntity.x;
    this.propY.value = this.currentEntity.y;
    this.propWidth.value = this.currentEntity.width;
    this.propHeight.value = this.currentEntity.height;
    this.propName.value = this.currentEntity.name;

    // Update color inputs for objects
    if (this.currentEntity.type === 'object' && this.currentEntity.color) {
      this.propColor.value = this.currentEntity.color;
      this.propColorPicker.value = this.currentEntity.color;
      this.propColor.disabled = false;
      this.propColorPicker.disabled = false;
    } else {
      this.propColor.value = '';
      this.propColorPicker.value = '#33FFFF';
      this.propColor.disabled = true;
      this.propColorPicker.disabled = true;
    }

    this.isUpdatingInputs = false;

    // Clear any validation errors
    this.clearAllValidationErrors();
  }

  /**
   * Clear property input values
   */
  clearPropertyInputs() {
    this.propX.value = '';
    this.propY.value = '';
    this.propWidth.value = '';
    this.propHeight.value = '';
    this.propColor.value = '';
    this.propColorPicker.value = '#33FFFF';
    this.propName.value = '';
    
    // Disable color inputs
    this.propColor.disabled = true;
    this.propColorPicker.disabled = true;
    
    this.clearAllValidationErrors();
  }

  /**
   * Show validation error for a property
   * @param {string} property - Property name
   * @param {string} message - Error message
   */
  showValidationError(property, message) {
    const input = document.getElementById(`prop-${property}`);
    if (!input) return;

    // Add error class
    input.classList.add('error');
    
    // Remove existing error message
    this.clearValidationError(property);
    
    // Add error message
    const errorElement = document.createElement('div');
    errorElement.className = 'error';
    errorElement.textContent = message;
    errorElement.id = `error-${property}`;
    
    input.parentNode.appendChild(errorElement);
  }

  /**
   * Clear validation error for a property
   * @param {string} property - Property name
   */
  clearValidationError(property) {
    const input = document.getElementById(`prop-${property}`);
    const errorElement = document.getElementById(`error-${property}`);
    
    if (input) {
      input.classList.remove('error');
    }
    
    if (errorElement) {
      errorElement.remove();
    }
  }

  /**
   * Clear all validation errors
   */
  clearAllValidationErrors() {
    const properties = ['x', 'y', 'width', 'height', 'color', 'name'];
    properties.forEach(property => {
      this.clearValidationError(property);
    });
  }

  /**
   * Get current entity
   * @returns {Entity|null} Current entity
   */
  getCurrentEntity() {
    return this.currentEntity;
  }

  /**
   * Focus on the first property input
   */
  focusFirstInput() {
    if (this.currentEntity) {
      this.propX.focus();
      this.propX.select();
    }
  }

  /**
   * Handle keyboard shortcuts within property panel
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyboardShortcuts(event) {
    if (!this.currentEntity) return;

    switch (event.key) {
      case 'Tab':
        // Handle tab navigation (default behavior is fine)
        break;
        
      case 'Enter':
        // Move to next input or apply changes
        const inputs = [this.propX, this.propY, this.propWidth, this.propHeight, this.propName];
        const currentIndex = inputs.indexOf(event.target);
        if (currentIndex !== -1 && currentIndex < inputs.length - 1) {
          event.preventDefault();
          inputs[currentIndex + 1].focus();
          inputs[currentIndex + 1].select();
        }
        break;
    }
  }

  /**
   * Set property panel busy state
   * @param {boolean} busy - Whether panel is busy
   */
  setBusyState(busy) {
    if (busy) {
      this.propertyPanel.classList.add('loading');
    } else {
      this.propertyPanel.classList.remove('loading');
    }
  }
}

// Export for global access
window.ToolbarManager = ToolbarManager;
