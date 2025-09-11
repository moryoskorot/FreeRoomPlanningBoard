/**
 * Drag and Drop Manager
 * Handles all drag-and-drop interactions for entities on the canvas
 */
class DragDropManager {
    constructor(app) {
        this.app = app;
        this.isDragging = false;
        this.dragEntity = null;
        this.dragOffset = { x: 0, y: 0 };
        this.startPosition = { x: 0, y: 0 };
        this.canvas = null;
        this.gridSize = 10;
        this.snapThreshold = 15; // pixels for edge-to-edge snapping
        
        this.init();
    }

    init() {
        this.canvas = document.getElementById('canvas');
        if (!this.canvas) {
            console.error('Canvas element not found');
            return;
        }

        // Bind event handlers
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);

        // Add event listeners
        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('mouseup', this.handleMouseUp);
        document.addEventListener('keydown', this.handleKeyDown);

        console.log('DragDropManager initialized');
    }

    handleMouseDown(event) {
        const entityElement = event.target.closest('.entity');
        if (!entityElement) return;

        const entityId = entityElement.dataset.id;
        const entity = this.app.state.getEntity(entityId);
        
        if (!entity) return;

        // Prevent default to avoid text selection
        event.preventDefault();

        // Select the entity
        this.app.state.setSelectedEntity(entityId);

        // Start drag operation
        this.startDrag(entity, event, entityElement);
    }

    startDrag(entity, event, entityElement) {
        this.isDragging = true;
        this.dragEntity = entity;
        
        // Calculate offset from mouse to entity top-left corner
        const rect = entityElement.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();
        
        this.dragOffset.x = event.clientX - rect.left;
        this.dragOffset.y = event.clientY - rect.top;
        
        // Store starting position for potential revert
        this.startPosition.x = entity.x;
        this.startPosition.y = entity.y;

        // Add visual feedback
        entityElement.classList.add('dragging');
        this.canvas.classList.add('drag-active');

        // Create ghost/preview if needed
        this.createDragPreview(entityElement);

        console.log(`Started dragging entity: ${entity.name} (${entity.id})`);
    }

    handleMouseMove(event) {
        if (!this.isDragging || !this.dragEntity) return;

        event.preventDefault();

        // Calculate new position
        const canvasRect = this.canvas.getBoundingClientRect();
        const newX = event.clientX - canvasRect.left - this.dragOffset.x;
        const newY = event.clientY - canvasRect.top - this.dragOffset.y;

        // Apply constraints and snapping
        const constrainedPos = this.applyConstraints(newX, newY, this.dragEntity);
        const snappedPos = this.applySnapping(constrainedPos.x, constrainedPos.y, this.dragEntity);

        // Update entity position
        this.updateEntityPosition(snappedPos.x, snappedPos.y);

        // Update visual feedback
        this.updateDragFeedback(snappedPos.x, snappedPos.y);
    }

    handleMouseUp(event) {
        if (!this.isDragging) return;

        this.endDrag();
    }

    handleKeyDown(event) {
        if (!this.isDragging) return;

        // ESC key cancels drag
        if (event.key === 'Escape') {
            this.cancelDrag();
        }
    }

    applyConstraints(x, y, entity) {
        const canvasRect = this.canvas.getBoundingClientRect();
        const canvasWidth = canvasRect.width;
        const canvasHeight = canvasRect.height;

        // Keep entity within canvas bounds
        const minX = 0;
        const minY = 0;
        const maxX = canvasWidth - entity.width;
        const maxY = canvasHeight - entity.height;

        return {
            x: Math.max(minX, Math.min(maxX, x)),
            y: Math.max(minY, Math.min(maxY, y))
        };
    }

    applySnapping(x, y, entity) {
        // Grid snapping (always enabled)
        let snappedX = snapToGrid(x, this.gridSize);
        let snappedY = snapToGrid(y, this.gridSize);

        // Edge-to-edge snapping with other entities
        const edgeSnap = this.getEdgeSnapPosition(snappedX, snappedY, entity);
        if (edgeSnap) {
            snappedX = edgeSnap.x;
            snappedY = edgeSnap.y;
        }

        return { x: snappedX, y: snappedY };
    }

    getEdgeSnapPosition(x, y, entity) {
        const entities = this.app.state.getAllEntities();
        let bestSnap = null;
        let minDistance = this.snapThreshold;

        for (const otherEntity of entities) {
            if (otherEntity.id === entity.id) continue;

            // Calculate potential snap positions
            const snapPositions = this.calculateSnapPositions(x, y, entity, otherEntity);

            for (const snapPos of snapPositions) {
                const distance = Math.sqrt(
                    Math.pow(snapPos.x - x, 2) + Math.pow(snapPos.y - y, 2)
                );

                if (distance < minDistance) {
                    minDistance = distance;
                    bestSnap = snapPos;
                }
            }
        }

        return bestSnap;
    }

    calculateSnapPositions(x, y, entity, otherEntity) {
        const positions = [];
        const margin = 0; // No margin for exact edge alignment

        // Snap to left edge
        positions.push({
            x: otherEntity.x - entity.width - margin,
            y: y,
            type: 'left'
        });

        // Snap to right edge
        positions.push({
            x: otherEntity.x + otherEntity.width + margin,
            y: y,
            type: 'right'
        });

        // Snap to top edge
        positions.push({
            x: x,
            y: otherEntity.y - entity.height - margin,
            type: 'top'
        });

        // Snap to bottom edge
        positions.push({
            x: x,
            y: otherEntity.y + otherEntity.height + margin,
            type: 'bottom'
        });

        // Align edges (same x or y position)
        positions.push({
            x: otherEntity.x,
            y: y,
            type: 'align-left'
        });

        positions.push({
            x: otherEntity.x + otherEntity.width - entity.width,
            y: y,
            type: 'align-right'
        });

        positions.push({
            x: x,
            y: otherEntity.y,
            type: 'align-top'
        });

        positions.push({
            x: x,
            y: otherEntity.y + otherEntity.height - entity.height,
            type: 'align-bottom'
        });

        return positions;
    }

    updateEntityPosition(x, y) {
        // Update the entity data
        this.dragEntity.x = x;
        this.dragEntity.y = y;

        // Trigger visual update
        this.app.canvas.updateEntityElement(this.dragEntity);
        
        // Update property inputs if this entity is selected
        if (this.app.state.selectedEntityId === this.dragEntity.id) {
            this.app.toolbar.updatePropertyInputs(this.dragEntity);
        }

        // Trigger state change event for JSON update
        this.app.state.dispatchEvent('entityUpdated', {
            entityId: this.dragEntity.id,
            entity: this.dragEntity
        });
    }

    updateDragFeedback(x, y) {
        // Update position indicator or snap guides
        const entityElement = this.canvas.querySelector(`[data-id="${this.dragEntity.id}"]`);
        if (entityElement) {
            // Add snap indicators
            this.updateSnapIndicators(x, y);
        }
    }

    updateSnapIndicators(x, y) {
        // Remove existing indicators
        this.clearSnapIndicators();

        // Add new snap indicators (visual guides)
        const entities = this.app.state.getAllEntities();
        for (const entity of entities) {
            if (entity.id === this.dragEntity.id) continue;

            const snapInfo = this.getSnapInfo(x, y, this.dragEntity, entity);
            if (snapInfo.isSnapping) {
                this.showSnapIndicator(entity, snapInfo.type);
            }
        }
    }

    getSnapInfo(x, y, entity, otherEntity) {
        const threshold = this.snapThreshold;
        
        // Check for potential snaps
        const leftSnap = Math.abs((otherEntity.x - entity.width) - x) < threshold;
        const rightSnap = Math.abs((otherEntity.x + otherEntity.width) - x) < threshold;
        const topSnap = Math.abs((otherEntity.y - entity.height) - y) < threshold;
        const bottomSnap = Math.abs((otherEntity.y + otherEntity.height) - y) < threshold;

        if (leftSnap || rightSnap || topSnap || bottomSnap) {
            return {
                isSnapping: true,
                type: leftSnap ? 'left' : rightSnap ? 'right' : topSnap ? 'top' : 'bottom'
            };
        }

        return { isSnapping: false };
    }

    showSnapIndicator(entity, type) {
        const entityElement = this.canvas.querySelector(`[data-id="${entity.id}"]`);
        if (entityElement) {
            entityElement.classList.add('snap-target', `snap-${type}`);
        }
    }

    clearSnapIndicators() {
        const indicators = this.canvas.querySelectorAll('.snap-target');
        indicators.forEach(el => {
            el.classList.remove('snap-target', 'snap-left', 'snap-right', 'snap-top', 'snap-bottom');
        });
    }

    createDragPreview(entityElement) {
        // Optional: Create a semi-transparent preview
        // For now, we'll just use the existing element with visual feedback
    }

    endDrag() {
        if (!this.isDragging) return;

        console.log(`Ended dragging entity: ${this.dragEntity.name} at (${this.dragEntity.x}, ${this.dragEntity.y})`);

        // Clean up visual feedback
        this.clearDragFeedback();

        // Reset drag state
        this.isDragging = false;
        this.dragEntity = null;
        this.dragOffset = { x: 0, y: 0 };
        this.startPosition = { x: 0, y: 0 };

        // Final state update
        this.app.state.dispatchEvent('dragCompleted', {
            entityId: this.app.state.selectedEntityId
        });
    }

    cancelDrag() {
        if (!this.isDragging || !this.dragEntity) return;

        console.log(`Cancelled dragging entity: ${this.dragEntity.name}`);

        // Revert to start position
        this.dragEntity.x = this.startPosition.x;
        this.dragEntity.y = this.startPosition.y;

        // Update visual state
        this.app.canvas.updateEntityElement(this.dragEntity);
        this.app.toolbar.updatePropertyInputs(this.dragEntity);

        // Clean up and end drag
        this.clearDragFeedback();
        this.endDrag();
    }

    clearDragFeedback() {
        // Remove dragging class from entity
        if (this.dragEntity) {
            const entityElement = this.canvas.querySelector(`[data-id="${this.dragEntity.id}"]`);
            if (entityElement) {
                entityElement.classList.remove('dragging');
            }
        }

        // Remove canvas drag state
        this.canvas.classList.remove('drag-active');

        // Clear snap indicators
        this.clearSnapIndicators();
    }

    // Public methods for external control
    setGridSize(size) {
        this.gridSize = Math.max(1, size);
    }

    setSnapThreshold(threshold) {
        this.snapThreshold = Math.max(0, threshold);
    }

    isCurrentlyDragging() {
        return this.isDragging;
    }

    getCurrentDragEntity() {
        return this.dragEntity;
    }

    // Clean up method
    destroy() {
        if (this.canvas) {
            this.canvas.removeEventListener('mousedown', this.handleMouseDown);
        }
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('mouseup', this.handleMouseUp);
        document.removeEventListener('keydown', this.handleKeyDown);

        console.log('DragDropManager destroyed');
    }
}

// Make available globally
window.DragDropManager = DragDropManager;
