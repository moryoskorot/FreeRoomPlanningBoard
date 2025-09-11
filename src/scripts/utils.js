/**
 * Utility functions for the Free Room Planning Board application
 */

/**
 * Generate a unique ID for entities
 * @param {string} prefix - Prefix for the ID (e.g., 'room', 'object')
 * @returns {string} Unique ID
 */
function generateId(prefix = 'entity') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Snap a value to the nearest grid increment
 * @param {number} value - Value to snap
 * @param {number} gridSize - Grid size (default: 10)
 * @returns {number} Snapped value
 */
function snapToGrid(value, gridSize = 10) {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Clamp a value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Check if a hex color is light or dark
 * @param {string} hex - Hex color string (e.g., '#FFFFFF')
 * @returns {boolean} True if light, false if dark
 */
function isLightColor(hex) {
  // Remove # if present
  const color = hex.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  return luminance > 0.5;
}

/**
 * Validate hex color format
 * @param {string} hex - Hex color string
 * @returns {boolean} True if valid hex color
 */
function isValidHexColor(hex) {
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(hex);
}

/**
 * Convert hex color to RGB object
 * @param {string} hex - Hex color string
 * @returns {object|null} RGB object or null if invalid
 */
function hexToRgb(hex) {
  if (!isValidHexColor(hex)) return null;
  
  const color = hex.replace('#', '');
  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);
  
  return { r, g, b };
}

/**
 * Get random hex color
 * @returns {string} Random hex color
 */
function getRandomColor() {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D2B4DE'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Debounce function to limit rapid function calls
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {function} Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function to limit function calls
 * @param {function} func - Function to throttle
 * @param {number} limit - Limit in milliseconds
 * @returns {function} Throttled function
 */
function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Get element position relative to page
 * @param {HTMLElement} element - Element to get position of
 * @returns {object} Position object with x and y
 */
function getElementPosition(element) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + window.pageXOffset,
    y: rect.top + window.pageYOffset
  };
}

/**
 * Get mouse position relative to element
 * @param {MouseEvent} event - Mouse event
 * @param {HTMLElement} element - Element to get relative position to
 * @returns {object} Position object with x and y
 */
function getRelativeMousePosition(event, element) {
  const rect = element.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

/**
 * Check if two rectangles overlap
 * @param {object} rect1 - First rectangle {x, y, width, height}
 * @param {object} rect2 - Second rectangle {x, y, width, height}
 * @returns {boolean} True if rectangles overlap
 */
function rectanglesOverlap(rect1, rect2) {
  return !(rect1.x + rect1.width < rect2.x || 
           rect2.x + rect2.width < rect1.x || 
           rect1.y + rect1.height < rect2.y || 
           rect2.y + rect2.height < rect1.y);
}

/**
 * Calculate distance between two points
 * @param {object} point1 - First point {x, y}
 * @param {object} point2 - Second point {x, y}
 * @returns {number} Distance between points
 */
function calculateDistance(point1, point2) {
  const dx = point2.x - point1.x;
  const dy = point2.y - point1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Format JSON string with syntax highlighting
 * @param {object} obj - Object to format
 * @returns {string} Formatted JSON string with HTML tags
 */
function formatJsonWithSyntaxHighlighting(obj) {
  const json = JSON.stringify(obj, null, 2);
  
  return json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
      let cls = 'json-number';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'json-key';
        } else {
          cls = 'json-string';
        }
      } else if (/true|false/.test(match)) {
        cls = 'json-boolean';
      } else if (/null/.test(match)) {
        cls = 'json-null';
      }
      return '<span class="' + cls + '">' + match + '</span>';
    })
    .replace(/([{}[\]])/g, '<span class="json-bracket">$1</span>');
}

/**
 * Validate numeric input
 * @param {string|number} value - Value to validate
 * @param {number} min - Minimum value (optional)
 * @param {number} max - Maximum value (optional)
 * @returns {object} Validation result {isValid, value, error}
 */
function validateNumericInput(value, min = null, max = null) {
  const num = parseFloat(value);
  
  if (isNaN(num)) {
    return { isValid: false, value: null, error: 'Invalid number' };
  }
  
  if (min !== null && num < min) {
    return { isValid: false, value: num, error: `Value must be at least ${min}` };
  }
  
  if (max !== null && num > max) {
    return { isValid: false, value: num, error: `Value must be at most ${max}` };
  }
  
  return { isValid: true, value: num, error: null };
}

/**
 * Generate entity name with counter
 * @param {string} type - Entity type ('room' or 'object')
 * @param {number} counter - Counter for naming
 * @returns {string} Generated name
 */
function generateEntityName(type, counter) {
  const names = {
    room: ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office', 'Dining Room', 'Study', 'Guest Room'],
    object: ['Chair', 'Table', 'Sofa', 'Desk', 'Bed', 'Cabinet', 'Shelf', 'Lamp']
  };
  
  const nameList = names[type] || ['Item'];
  const baseName = nameList[counter % nameList.length];
  const suffix = counter >= nameList.length ? ` ${Math.floor(counter / nameList.length) + 1}` : '';
  
  return `${baseName}${suffix}`;
}

/**
 * Convert rotation angle to display dimensions
 * @param {number} width - Original width
 * @param {number} height - Original height
 * @param {number} rotation - Rotation angle (0, 90, 180, 270)
 * @returns {object} Display dimensions {width, height}
 */
function getRotatedDimensions(width, height, rotation) {
  const normalizedRotation = rotation % 360;
  
  if (normalizedRotation === 90 || normalizedRotation === 270) {
    return { width: height, height: width };
  }
  
  return { width, height };
}

/**
 * Create event dispatcher for component communication
 * @returns {object} Event dispatcher with on, off, emit methods
 */
function createEventDispatcher() {
  const events = {};
  
  return {
    on(event, callback) {
      if (!events[event]) {
        events[event] = [];
      }
      events[event].push(callback);
    },
    
    off(event, callback) {
      if (events[event]) {
        events[event] = events[event].filter(cb => cb !== callback);
      }
    },
    
    emit(event, data) {
      if (events[event]) {
        events[event].forEach(callback => callback(data));
      }
    }
  };
}

// Export functions for use in other modules
window.Utils = {
  generateId,
  snapToGrid,
  clamp,
  isLightColor,
  isValidHexColor,
  hexToRgb,
  getRandomColor,
  debounce,
  throttle,
  getElementPosition,
  getRelativeMousePosition,
  rectanglesOverlap,
  calculateDistance,
  formatJsonWithSyntaxHighlighting,
  validateNumericInput,
  generateEntityName,
  getRotatedDimensions,
  createEventDispatcher
};
