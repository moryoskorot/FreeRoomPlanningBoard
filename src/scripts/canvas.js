'use strict';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 4;
const GUIDE_DISTANCE = 6;

class PlanCanvas {
  constructor(model, callbacks) {
    this.model = model;
    this.callbacks = callbacks;
    this.viewport = document.querySelector('#viewport');
    this.world = document.querySelector('#world');
    this.nodes = new Map();
    this.view = { x: 0, y: 0, scale: 1 };
    this.zoomFloor = MIN_ZOOM;
    this.mode = 'select';
    this.fitted = true;
    this.space = false;
    this.gesture = null;
    this.guides = {};
    for (const axis of ['x', 'y']) {
      const guide = document.createElement('div');
      guide.className = `alignment-guide guide-${axis}`;
      guide.hidden = true;
      guide.setAttribute('aria-hidden', 'true');
      this.viewport.append(guide);
      this.guides[axis] = guide;
    }

    this.viewport.addEventListener('pointerdown', event => this.start(event));
    this.viewport.addEventListener('pointermove', event => this.move(event));
    this.viewport.addEventListener('pointerup', event => this.finish(event));
    this.viewport.addEventListener('lostpointercapture', event => {
      if (this.gesture?.pointer === event.pointerId) this.cancel();
    });
    this.viewport.addEventListener('pointercancel', event => {
      if (this.gesture?.pointer === event.pointerId) this.cancel();
    });
    this.viewport.addEventListener('click', event => {
      const button = event.target.closest('.canvas-entity');
      if (event.detail === 0 && button) this.callbacks.select(this.nodes.get(button.dataset.id).entity);
    });
    this.viewport.addEventListener('wheel', event => {
      if (this.gesture) return;
      event.preventDefault();
      const point = this.point(event);
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      this.zoom(this.view.scale * Math.exp(-clamp(delta, -150, 150) * 0.0025), point);
    }, { passive: false });

    new ResizeObserver(() => {
      const previous = this.viewportSize;
      const size = this.size;
      this.viewportSize = size;
      if (this.gesture) this.cancel();
      if (this.fitted || !previous) {
        this.fit();
      } else {
        this.view.x += (size.width - previous.width) / 2;
        this.view.y += (size.height - previous.height) / 2;
        this.paintView();
      }
    }).observe(this.viewport);
  }

  get size() {
    return { width: this.viewport.clientWidth, height: this.viewport.clientHeight };
  }

  point(event) {
    const rect = this.viewport.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  toWorld(point) {
    return { x: (point.x - this.view.x) / this.view.scale, y: (point.y - this.view.y) / this.view.scale };
  }

  visibleCenter() {
    const { width, height } = this.size;
    return this.toWorld({ x: width / 2, y: height / 2 });
  }

  fit() {
    if (this.gesture) return;
    const { width, height } = this.size;
    if (!width || !height) return;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const entity of this.model.entities) {
      const size = dimensions(entity);
      left = Math.min(left, entity.x);
      top = Math.min(top, entity.y);
      right = Math.max(right, entity.x + size.width);
      bottom = Math.max(bottom, entity.y + size.height);
    }
    if (!Number.isFinite(left)) [left, top, right, bottom] = [0, 0, 0, 0];

    const padding = width < 560 ? 22 : 56;
    const scale = Math.min(
      Math.max(width - padding * 2, width * 0.55) / Math.max(right - left, 1),
      Math.max(height - 112, height * 0.55) / Math.max(bottom - top, 1),
      1.28
    );
    this.zoomFloor = Math.min(MIN_ZOOM, scale);
    this.view = {
      x: width / 2 - ((left + right) / 2) * scale,
      y: (height - 48) / 2 - ((top + bottom) / 2) * scale,
      scale
    };
    this.fitted = true;
    this.paintView();
  }

  reveal(entity) {
    const { width, height } = this.size;
    const size = dimensions(entity);
    const { scale, x, y } = this.view;
    const centerX = (entity.x + size.width / 2) * scale + x;
    const centerY = (entity.y + size.height / 2) * scale + y;
    const outside = centerX < 34 || centerY < 35 || centerX > width - 34 || centerY > height - 70;
    if (outside) {
      this.view.x += width / 2 - centerX;
      this.view.y += (height - 48) / 2 - centerY;
      this.fitted = false;
      this.paintView();
    }
  }

  zoom(scale, point) {
    if (this.gesture) return;
    const { width, height } = this.size;
    point ??= { x: width / 2, y: (height - 48) / 2 };
    const origin = this.toWorld(point);
    scale = clamp(scale, this.zoomFloor, MAX_ZOOM);
    this.view = { scale, x: point.x - origin.x * scale, y: point.y - origin.y * scale };
    this.fitted = false;
    this.paintView();
  }

  paintView() {
    const { x, y, scale } = this.view;
    let grid = this.model.board.settings.gridSize * scale;
    while (grid < 4) grid *= 5;
    this.world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    this.viewport.style.setProperty('--grid-step', `${grid}px`);
    this.viewport.style.setProperty('--grid-major', `${grid * 5}px`);
    this.viewport.style.setProperty('--grid-x', `${x}px`);
    this.viewport.style.setProperty('--grid-y', `${y}px`);
    this.callbacks.zoom(scale, this.zoomFloor);
  }

  render() {
    this.cancel();
    const visible = new Set();
    for (const [index, entity] of this.model.entities.entries()) {
      let node = this.nodes.get(entity.id);
      if (!node) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'canvas-entity';
        button.dataset.id = entity.id;
        const detail = document.createElement('span');
        detail.className = 'entity-detail';
        detail.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.className = 'entity-label';
        const handle = document.createElement('span');
        handle.className = 'resize-handle';
        handle.setAttribute('aria-hidden', 'true');
        button.append(detail, label, handle);
        this.world.append(button);
        node = { button, detail, label, handle };
        this.nodes.set(entity.id, node);
      }

      visible.add(entity.id);
      node.entity = entity;
      node.button.dataset.type = entity.type;
      node.button.dataset.shape = entity.shape ?? '';
      node.button.style.zIndex = index + 1;
      node.button.setAttribute('aria-label', `${entity.name}, ${entity.type}`);
      node.label.textContent = entity.name;
      this.paintEntity(entity);
    }

    for (const [id, node] of this.nodes) {
      if (!visible.has(id)) {
        node.button.remove();
        this.nodes.delete(id);
      }
    }
    this.paintSelection();
  }

  paintEntity(entity, preview = {}) {
    const node = this.nodes.get(entity.id);
    const { width, height } = dimensions(entity);
    const visibleWidth = preview.width ?? width;
    const visibleHeight = preview.height ?? height;
    node.button.style.left = `${preview.x ?? entity.x}px`;
    node.button.style.top = `${preview.y ?? entity.y}px`;
    node.button.style.width = `${visibleWidth}px`;
    node.button.style.height = `${visibleHeight}px`;
    node.button.style.setProperty('--object-color', entity.color);
    node.detail.style.setProperty('--rotation', `${entity.rotation}deg`);
    node.detail.style.setProperty('--detail-width', `${entity.rotation % 180 ? visibleHeight : visibleWidth}px`);
    node.detail.style.setProperty('--detail-height', `${entity.rotation % 180 ? visibleWidth : visibleHeight}px`);
  }

  paintSelection() {
    const selectedId = this.model.board.selection.selectedId;
    for (const [id, node] of this.nodes) {
      node.button.setAttribute('aria-pressed', id === selectedId);
    }
  }

  setMode(mode) {
    this.mode = mode;
    this.viewport.classList.toggle('pan-mode', mode === 'pan' || this.space);
  }

  setSpace(active) {
    this.space = active;
    this.setMode(this.mode);
  }

  start(event) {
    if (this.gesture || !event.isPrimary || (event.button !== 0 && event.button !== 1)) return;
    if (event.target.closest('.empty-board')) return;
    const element = event.target.closest('.canvas-entity');
    const entity = element && this.nodes.get(element.dataset.id)?.entity;
    const point = this.point(event);
    const pan = this.mode === 'pan' || this.space || event.button === 1;
    this.viewport.focus({ preventScroll: true });
    if (entity && !pan) this.callbacks.select(entity);
    const type = pan || !entity ? 'pan' : event.target.closest('.resize-handle') ? 'resize' : 'drag';
    const contents = type === 'drag' ? this.model.contents(entity) : [];
    this.gesture = {
      pointer: event.pointerId,
      point,
      view: { ...this.view },
      moving: false,
      type,
      entity: pan ? null : entity,
      contents,
      ignored: new Set([entity, ...contents]),
      clear: !pan && !entity
    };
    this.viewport.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  move(event) {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointer) return;
    const point = this.point(event);
    const dx = point.x - gesture.point.x;
    const dy = point.y - gesture.point.y;
    if (!gesture.moving && Math.hypot(dx, dy) < 3) return;
    gesture.moving = true;

    if (gesture.type === 'pan') {
      this.fitted = false;
      this.viewport.classList.add('panning');
      this.view.x = gesture.view.x + dx;
      this.view.y = gesture.view.y + dy;
      this.paintView();
      return;
    }

    const { entity, view } = gesture;
    const { width, height } = dimensions(entity);
    const snap = this.model.board.settings.snapToGrid && !event.altKey;
    const grid = this.model.board.settings.gridSize;
    const round = value => snap ? Math.round(value / grid) * grid : Math.round(value * 100) / 100;
    let preview;
    if (gesture.type === 'resize') {
      preview = {
        width: clamp(round(width + dx / view.scale), Math.min(width, 8), GEOMETRY_LIMIT),
        height: clamp(round(height + dy / view.scale), Math.min(height, 8), GEOMETRY_LIMIT)
      };
    } else {
      const x = entity.x + dx / view.scale;
      const y = entity.y + dy / view.scale;
      const edges = snap ? this.snapEdges({ x, y, width, height }, gesture.ignored) : {};
      const movement = this.model.movement(entity, {
        x: clamp(edges.x?.position ?? round(x), -GEOMETRY_LIMIT, GEOMETRY_LIMIT),
        y: clamp(edges.y?.position ?? round(y), -GEOMETRY_LIMIT, GEOMETRY_LIMIT)
      }, gesture.contents);
      preview = movement.position;
      for (const object of gesture.contents) {
        this.paintEntity(object, { x: object.x + movement.offsetX, y: object.y + movement.offsetY });
      }
      this.paintGuides(edges);
    }

    gesture.preview = preview;
    this.paintEntity(entity, preview);
    this.callbacks.preview(entity, preview);
  }

  snapEdges(box, ignored) {
    const tolerance = Math.min(12, GUIDE_DISTANCE / this.view.scale);
    const result = {};
    for (const target of this.model.entities) {
      if (ignored.has(target)) continue;
      const size = dimensions(target);
      for (const [axis, length, cross, crossLength] of [
        ['x', 'width', 'y', 'height'], ['y', 'height', 'x', 'width']
      ]) {
        if (box[cross] > target[cross] + size[crossLength] + tolerance ||
            target[cross] > box[cross] + box[crossLength] + tolerance) continue;
        for (const guide of [target[axis], target[axis] + size[length]]) {
          for (const offset of [0, box[length]]) {
            const position = guide - offset;
            const distance = Math.abs(position - box[axis]);
            if (distance <= tolerance && distance < (result[axis]?.distance ?? Infinity)) {
              result[axis] = { guide, position, distance };
            }
          }
        }
      }
    }
    return result;
  }

  paintGuides(edges) {
    for (const [axis, element] of Object.entries(this.guides)) {
      const edge = edges[axis];
      element.hidden = !edge;
      if (edge) element.style[axis === 'x' ? 'left' : 'top'] = `${edge.guide * this.view.scale + this.view[axis]}px`;
    }
  }

  endGesture() {
    const gesture = this.gesture;
    this.gesture = null;
    this.viewport.classList.remove('panning');
    this.paintGuides({});
    if (this.viewport.hasPointerCapture(gesture.pointer)) this.viewport.releasePointerCapture(gesture.pointer);
    return gesture;
  }

  finish(event) {
    if (!this.gesture || this.gesture.pointer !== event.pointerId) return;
    const { entity, preview, clear, moving, type } = this.endGesture();
    if (preview) this.callbacks.commit(entity, type === 'resize' ? originalSize(entity, preview) : preview);
    if (!moving && clear) this.callbacks.select(null);
  }

  cancel() {
    if (!this.gesture) return false;
    const { entity, view, type, contents } = this.endGesture();
    if (entity) {
      this.paintEntity(entity);
      for (const object of contents) this.paintEntity(object);
      this.callbacks.preview(entity, {});
    }
    if (type === 'pan') {
      this.view = view;
      this.paintView();
    }
    return true;
  }
}
