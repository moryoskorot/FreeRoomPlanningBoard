/**
 * Sidebar Manager - Handles JSON display and real-time updates
 * Free Room Planning Board
 */

class SidebarManager {
  constructor(app) {
    this.app = app;
    this.appState = app.state;
    this.sidebar = document.getElementById('json-sidebar');
    this.jsonDisplay = null;
    this.toggleButton = null;
    this.isCollapsed = false;
    
    this.init();
  }

  /**
   * Initialize the sidebar manager
   */
  init() {
    console.log('Initializing Sidebar Manager...');
    
    // Get DOM elements
    this.jsonDisplay = this.sidebar.querySelector('.json-display');
    this.toggleButton = this.sidebar.querySelector('.sidebar-toggle');
    this.exportBtn = document.getElementById('export-json-btn');
    this.importBtn = document.getElementById('import-json-btn');
    this.fileInput = document.getElementById('import-file-input');
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initial render
    this.updateJSON();
  }

  /**
   * Set up event listeners
   */
  setupEventListeners() {
    // Listen for state changes
    this.appState.on('state-changed', () => {
      this.updateJSON();
    });

    // Listen for specific entity events for optimized updates
    this.appState.on('entity-created', () => {
      this.updateJSON();
    });

    this.appState.on('entity-updated', () => {
      this.updateJSON();
    });

    this.appState.on('entity-deleted', () => {
      this.updateJSON();
    });

    // Toggle button
    if (this.toggleButton) {
      this.toggleButton.addEventListener('click', () => {
        this.toggle();
      });
    }

    // Export button
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => {
        this.exportToFile();
      });
    }

    // Import button
    if (this.importBtn) {
      this.importBtn.addEventListener('click', () => {
        this.fileInput.click();
      });
    }

    // File input
    if (this.fileInput) {
      this.fileInput.addEventListener('change', (event) => {
        this.handleFileImport(event);
      });
    }

    // Handle keyboard shortcuts
    document.addEventListener('keydown', (event) => {
      if (event.ctrlKey && event.key === 'j') {
        event.preventDefault();
        this.toggle();
      }
    });
  }

  /**
   * Update JSON display with current state
   */
  updateJSON() {
    if (!this.jsonDisplay) return;

    try {
      // Get current state
      const state = this.appState.getState();
      
      // Create simplified view for display
      const displayData = {
        rooms: state.rooms.map(room => ({
          id: room.id,
          name: room.name,
          x: room.x,
          y: room.y,
          width: room.width,
          height: room.height,
          rotation: room.rotation
        })),
        objects: state.objects.map(object => ({
          id: object.id,
          name: object.name,
          x: object.x,
          y: object.y,
          width: object.width,
          height: object.height,
          color: object.color,
          rotation: object.rotation
        })),
        settings: {
          gridSize: state.settings.gridSize,
          snapToGrid: state.settings.snapToGrid
        }
      };

      // Format JSON with syntax highlighting
      const formattedJSON = Utils.formatJsonWithSyntaxHighlighting(displayData);
      this.jsonDisplay.innerHTML = formattedJSON;
      
      // Update accessibility
      this.jsonDisplay.setAttribute('aria-label', 
        `JSON data: ${state.rooms.length} rooms, ${state.objects.length} objects`);

    } catch (error) {
      console.error('Error updating JSON display:', error);
      this.jsonDisplay.textContent = 'Error displaying JSON data';
    }
  }

  /**
   * Toggle sidebar visibility
   */
  toggle() {
    this.isCollapsed = !this.isCollapsed;
    
    if (this.isCollapsed) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  /**
   * Collapse the sidebar
   */
  collapse() {
    this.sidebar.classList.add('collapsed');
    this.isCollapsed = true;
    
    // Create expand button if it doesn't exist
    this.createExpandButton();
    
    // Update toggle button text
    if (this.toggleButton) {
      this.toggleButton.textContent = '→';
      this.toggleButton.setAttribute('aria-label', 'Expand JSON sidebar');
    }
    
    // Emit event for layout adjustments
    this.appState.emit('sidebar-collapsed', { sidebar: 'json' });
  }

  /**
   * Expand the sidebar
   */
  expand() {
    this.sidebar.classList.remove('collapsed');
    this.isCollapsed = false;
    
    // Remove expand button
    this.removeExpandButton();
    
    // Update toggle button text
    if (this.toggleButton) {
      this.toggleButton.textContent = '×';
      this.toggleButton.setAttribute('aria-label', 'Collapse JSON sidebar');
    }
    
    // Emit event for layout adjustments
    this.appState.emit('sidebar-expanded', { sidebar: 'json' });
  }

  /**
   * Create expand button for collapsed state
   */
  createExpandButton() {
    // Remove existing button first
    this.removeExpandButton();
    
    const expandBtn = document.createElement('button');
    expandBtn.className = 'sidebar-expand-btn';
    expandBtn.textContent = 'JSON';
    expandBtn.setAttribute('aria-label', 'Expand JSON sidebar');
    expandBtn.style.right = '0';
    
    expandBtn.addEventListener('click', () => {
      this.expand();
    });
    
    document.body.appendChild(expandBtn);
    this.expandButton = expandBtn;
  }

  /**
   * Remove expand button
   */
  removeExpandButton() {
    if (this.expandButton && this.expandButton.parentNode) {
      this.expandButton.parentNode.removeChild(this.expandButton);
      this.expandButton = null;
    }
  }

  /**
   * Get formatted JSON string
   * @returns {string} Formatted JSON
   */
  getFormattedJSON() {
    const state = this.appState.getState();
    return JSON.stringify(state, null, 2);
  }

  /**
   * Copy JSON to clipboard
   */
  async copyToClipboard() {
    try {
      const jsonString = this.getFormattedJSON();
      await navigator.clipboard.writeText(jsonString);
      
      // Show feedback
      this.showCopyFeedback();
      
    } catch (error) {
      console.error('Failed to copy JSON to clipboard:', error);
      
      // Fallback for older browsers
      this.fallbackCopyToClipboard();
    }
  }

  /**
   * Fallback copy method for older browsers
   */
  fallbackCopyToClipboard() {
    const jsonString = this.getFormattedJSON();
    const textArea = document.createElement('textarea');
    textArea.value = jsonString;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      this.showCopyFeedback();
    } catch (error) {
      console.error('Fallback copy failed:', error);
    }
    
    document.body.removeChild(textArea);
  }

  /**
   * Show copy feedback to user
   */
  showCopyFeedback() {
    // Create temporary feedback element
    const feedback = document.createElement('div');
    feedback.textContent = 'JSON copied to clipboard!';
    feedback.style.position = 'fixed';
    feedback.style.top = '20px';
    feedback.style.right = '20px';
    feedback.style.background = '#28A745';
    feedback.style.color = 'white';
    feedback.style.padding = '8px 16px';
    feedback.style.borderRadius = '4px';
    feedback.style.zIndex = '1000';
    feedback.style.fontSize = '14px';
    feedback.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
    
    document.body.appendChild(feedback);
    
    // Remove after 2 seconds
    setTimeout(() => {
      if (feedback.parentNode) {
        feedback.parentNode.removeChild(feedback);
      }
    }, 2000);
  }

  /**
   * Load JSON data from string
   * @param {string} jsonString - JSON string to load
   */
  loadFromJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      this.appState.loadState(data);
      
      // Show success feedback
      this.showLoadFeedback(true);
      
    } catch (error) {
      console.error('Failed to load JSON:', error);
      this.showLoadFeedback(false, error.message);
    }
  }

  /**
   * Show load feedback to user
   * @param {boolean} success - Whether load was successful
   * @param {string} error - Error message if failed
   */
  showLoadFeedback(success, error = null) {
    const feedback = document.createElement('div');
    feedback.textContent = success ? 
      'JSON data loaded successfully!' : 
      `Failed to load JSON: ${error}`;
    feedback.style.position = 'fixed';
    feedback.style.top = '20px';
    feedback.style.right = '20px';
    feedback.style.background = success ? '#28A745' : '#DC3545';
    feedback.style.color = 'white';
    feedback.style.padding = '8px 16px';
    feedback.style.borderRadius = '4px';
    feedback.style.zIndex = '1000';
    feedback.style.fontSize = '14px';
    feedback.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
    feedback.style.maxWidth = '300px';
    feedback.style.wordWrap = 'break-word';
    
    document.body.appendChild(feedback);
    
    // Remove after 3 seconds
    setTimeout(() => {
      if (feedback.parentNode) {
        feedback.parentNode.removeChild(feedback);
      }
    }, 3000);
  }

  /**
   * Validate JSON structure
   * @param {object} data - JSON data to validate
   * @returns {object} Validation result
   */
  validateJSONStructure(data) {
    const errors = [];
    const warnings = [];
    
    // Check required properties
    if (!data.hasOwnProperty('rooms')) {
      errors.push('Missing "rooms" property');
    } else if (!Array.isArray(data.rooms)) {
      errors.push('"rooms" must be an array');
    }
    
    if (!data.hasOwnProperty('objects')) {
      errors.push('Missing "objects" property');
    } else if (!Array.isArray(data.objects)) {
      errors.push('"objects" must be an array');
    }
    
    // Validate room structures
    if (data.rooms && Array.isArray(data.rooms)) {
      data.rooms.forEach((room, index) => {
        const required = ['id', 'name', 'x', 'y', 'width', 'height'];
        required.forEach(prop => {
          if (!room.hasOwnProperty(prop)) {
            errors.push(`Room ${index}: missing "${prop}" property`);
          }
        });
      });
    }
    
    // Validate object structures
    if (data.objects && Array.isArray(data.objects)) {
      data.objects.forEach((object, index) => {
        const required = ['id', 'name', 'x', 'y', 'width', 'height', 'color'];
        required.forEach(prop => {
          if (!object.hasOwnProperty(prop)) {
            errors.push(`Object ${index}: missing "${prop}" property`);
          }
        });
      });
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Handle file import
   * @param {Event} event - File input change event
   */
  handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      this.showLoadFeedback(false, 'Please select a JSON file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonString = e.target.result;
        this.loadFromJSON(jsonString);
      } catch (error) {
        this.showLoadFeedback(false, 'Failed to read file');
      }
    };

    reader.onerror = () => {
      this.showLoadFeedback(false, 'Failed to read file');
    };

    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
  }

  /**
   * Export current state as downloadable JSON file
   */
  exportToFile() {
    try {
      const jsonString = this.getFormattedJSON();
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `room-planning-${new Date().toISOString().slice(0, 10)}.json`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      // Show success feedback
      this.showCopyFeedback();
      
    } catch (error) {
      console.error('Failed to export JSON file:', error);
    }
  }

  /**
   * Get sidebar visibility state
   * @returns {boolean} Whether sidebar is visible
   */
  isVisible() {
    return !this.isCollapsed;
  }

  /**
   * Set sidebar visibility
   * @param {boolean} visible - Whether sidebar should be visible
   */
  setVisible(visible) {
    if (visible && this.isCollapsed) {
      this.expand();
    } else if (!visible && !this.isCollapsed) {
      this.collapse();
    }
  }
}

// Export for global access
window.SidebarManager = SidebarManager;
