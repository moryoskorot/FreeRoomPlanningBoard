'use strict';

const ICONS = {
  plan: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 11h8v10m0-10h4V3m0 8h6m-6 10v-4h6"/>',
  edit: '<path d="m14 6 4 4M5 19l4-.8L20 7a2.8 2.8 0 0 0-4-4L5 14z"/>',
  upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  download: '<path d="M12 4v12m-4-4 4 4 4-4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16"/>',
  'arrow-right': '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10a5 5 0 0 1 0 10h-2"/>',
  redo: '<path d="m15 14 5-5-5-5m5 5H10a5 5 0 0 0 0 10h2"/>',
  magnet: '<path d="M4 13V9a8 8 0 0 1 16 0v4h-5V9a3 3 0 0 0-6 0v4Zm0 0v4h5v-4m6 0v4h5v-4"/>',
  sliders: '<path d="M6 3v6m0 4v8m6-18v11m0 4v3m6-18v2m0 4v12M3 9h6m0 9h6m0-13h6"/>',
  cursor: '<path d="m5 3 14 11-7 1.1L9 21z"/>',
  hand: '<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-14 3l-2.5-4a1.5 1.5 0 0 1 2.5-1.5z"/>',
  room: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 11h7v9"/>',
  object: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  fit: '<path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/>',
  grid: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 4v16M4 12h16"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  rotate: '<path d="M3 12a9 9 0 1 1 3 6.7M3 6v6h6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

class Roomboard {
  constructor() {
    this.search = $('#search');
    this.layerList = $('#layer-list');
    this.boardName = $('#board-name');
    this.fields = all('[data-property]');
    this.dataDialog = $('#data-dialog');
    this.objectDialog = $('#object-dialog');
    this.mobile = matchMedia('(max-width: 960px)');
    this.model = new BoardModel(this.restore());
    this.canvas = new PlanCanvas(this.model, {
      select: entity => this.select(entity),
      zoom: (scale, minimum) => this.updateZoom(scale, minimum),
      preview: (entity, preview) => this.renderValues(entity, preview),
      commit: (entity, changes) => this.change(entity, changes)
    });

    for (const element of all('[data-icon]')) element.innerHTML = icon(element.dataset.icon);
    this.createSwatches();
    this.createObjectPicker();
    this.bindActions();
    this.setDrawer('');
    this.render();
    this.canvas.fit();
  }

  restore() {
    try {
      const data = localStorage.getItem(BOARD_KEY);
      return data === null ? exampleBoard() : decodeBoard(JSON.parse(data));
    } catch {
      $('#save-status').dataset.error = 'true';
      $('#save-status span:last-child').textContent = 'Local save unavailable';
      return exampleBoard();
    }
  }

  save() {
    const status = $('#save-status');
    let label = 'Saved locally';
    try {
      localStorage.setItem(BOARD_KEY, JSON.stringify(this.model.board));
      delete status.dataset.error;
    } catch {
      label = 'Local save unavailable';
      status.dataset.error = 'true';
    }
    const text = status.lastElementChild;
    if (text.textContent !== label) text.textContent = label;
  }

  bindActions() {
    for (const button of all('[data-add]')) button.addEventListener('click', () => this.add(button.dataset.add));
    $('#add-object').addEventListener('click', () => this.objectDialog.showModal());
    for (const button of all('[data-mode]')) button.addEventListener('click', () => this.mode(button.dataset.mode));
    for (const button of all('[data-drawer]')) button.addEventListener('click', () => this.setDrawer(button.dataset.drawer));

    $('#undo').addEventListener('click', () => this.history('undo'));
    $('#redo').addEventListener('click', () => this.history('redo'));
    $('#snap').addEventListener('click', () => {
      this.model.checkpoint();
      this.model.board.settings.snapToGrid = !this.model.board.settings.snapToGrid;
      this.commit();
    });
    $('#fit').addEventListener('click', () => this.canvas.fit());
    $('#zoom-in').addEventListener('click', () => this.canvas.zoom(this.canvas.view.scale * 1.2));
    $('#zoom-out').addEventListener('click', () => this.canvas.zoom(this.canvas.view.scale / 1.2));
    $('#zoom-value').addEventListener('click', () => this.canvas.zoom(1));
    this.search.addEventListener('input', () => this.renderLayers());
    this.layerList.addEventListener('click', event => {
      const button = event.target.closest('[data-layer]');
      if (!button) return;
      const entity = this.model.entities.find(item => item.id === button.dataset.layer);
      this.select(entity);
      this.canvas.reveal(entity);
      if (this.mobile.matches) this.setDrawer('');
    });
    this.boardName.addEventListener('change', () => {
      const name = this.boardName.value.trim() || 'Untitled plan';
      if (this.model.board.name !== name) {
        this.model.checkpoint();
        this.model.board.name = name;
        this.commit();
      }
      this.boardName.value = name;
    });
    this.boardName.addEventListener('keydown', event => {
      if (event.key === 'Enter') this.boardName.blur();
    });
    $('#properties-form').addEventListener('submit', event => event.preventDefault());
    for (const field of this.fields) {
      field.addEventListener('change', () => this.editField(field));
      field.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          this.editField(field);
        }
      });
    }
    $('#color-picker').addEventListener('change', event => {
      const entity = this.model.selected;
      if (entity?.type === 'object') this.change(entity, { color: event.target.value.toUpperCase() });
    });
    $('#rotate').addEventListener('click', () => this.rotate());
    $('#duplicate').addEventListener('click', () => this.duplicate());
    $('#remove').addEventListener('click', () => this.remove());
    $('#data-button').addEventListener('click', () => {
      this.renderJSON();
      this.dataDialog.showModal();
    });
    $('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
    $('#new-board').addEventListener('click', () => this.replace(blankBoard(), 'Blank board created. Undo to restore the previous board.'));
    for (const id of ['#load-example', '#empty-example']) {
      $(id).addEventListener('click', () => this.replace(exampleBoard(), 'Example plan loaded.'));
    }
    const fileInput = $('#import-file');
    $('#import').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (file) this.import(file);
    });
    $('#export').addEventListener('click', () => this.export());
    this.mobile.addEventListener('change', () => this.setDrawer(''));
    document.addEventListener('keydown', event => this.keyDown(event));
    document.addEventListener('keyup', event => {
      if (event.code === 'Space') this.canvas.setSpace(false);
    });
    window.addEventListener('blur', () => {
      this.canvas.setSpace(false);
      this.canvas.cancel();
    });
  }

  createSwatches() {
    for (const color of COLORS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.setProperty('--swatch', color);
      button.dataset.color = color;
      button.title = color;
      button.setAttribute('aria-label', `Set color to ${color}`);
      button.addEventListener('click', () => {
        const entity = this.model.selected;
        if (entity?.type === 'object') this.change(entity, { color });
      });
      $('#swatches').append(button);
    }
  }

  createObjectPicker() {
    const picker = $('#object-picker');
    for (const preset of OBJECT_PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'object-option';
      button.autofocus = preset.shape === null;

      const preview = document.createElement('span');
      preview.className = 'preset-preview';
      preview.dataset.shape = preset.shape ?? '';
      preview.setAttribute('aria-hidden', 'true');
      preview.style.setProperty('--object-color', preset.color);
      const scale = Math.min(37 / preset.width, 29 / preset.height);
      preview.style.setProperty('--detail-width', `${preset.width * scale}px`);
      preview.style.setProperty('--detail-height', `${preset.height * scale}px`);
      const art = document.createElement('span');
      art.className = 'entity-detail';
      preview.append(art);

      const name = document.createElement('span');
      name.textContent = preset.name;
      button.append(preview, name);
      button.addEventListener('click', () => {
        this.objectDialog.close();
        this.add('object', preset);
      });
      picker.append(button);
    }
  }

  editField(field) {
    const entity = this.model.selected;
    if (!entity) return;
    const property = field.dataset.property;
    let value = field.value.trim();
    if (property === 'color') {
      if (entity.type !== 'object') return;
      value = normalizeColor(value);
      if (!value) this.toast('Enter a hex color such as #77938F.');
    } else if (property === 'name') {
      if (!value) this.toast('Enter a name for this item.');
    } else {
      const minimum = property === 'width' || property === 'height' ? 0.01 : -GEOMETRY_LIMIT;
      value = boardNumber(value, minimum);
      if (value === null) this.toast('Enter a valid number within the supported range.');
    }

    if (value !== null && value !== '') {
      const rotated = entity.rotation % 180 !== 0;
      const fieldName = rotated ? { width: 'height', height: 'width' }[property] ?? property : property;
      this.change(entity, { [fieldName]: value });
    }
    this.renderProperties(entity);
  }

  setDrawer(name) {
    const previous = this.drawer;
    const mobile = this.mobile.matches;
    this.drawer = mobile ? name : '';
    for (const id of ['layers', 'properties']) {
      const panel = document.getElementById(id);
      const open = id === this.drawer;
      panel.classList.toggle('drawer-open', open);
      panel.inert = mobile && !open;
      document.querySelector(`[data-drawer="${id}"]`).setAttribute('aria-expanded', open);
    }
    $('.drawer-backdrop').hidden = !this.drawer;
    $('.editor').inert = Boolean(this.drawer);
    $('.app-header').inert = Boolean(this.drawer);
    if (this.drawer) {
      document.getElementById(this.drawer).querySelector('.drawer-close').focus();
    } else if (previous && mobile) {
      document.querySelector(`[data-drawer="${previous}"]`).focus();
    }
  }

  mode(mode) {
    this.canvas.setMode(mode);
    for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === mode);
  }

  keyDown(event) {
    if (event.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape' && this.drawer) {
      event.preventDefault();
      this.setDrawer('');
      return;
    }
    if (event.target.closest('input, textarea, [contenteditable]')) return;
    const key = event.key.toLowerCase();
    const modified = event.metaKey || event.ctrlKey;
    if (event.altKey) return;
    if (this.canvas.gesture) {
      if (key === 'escape') {
        event.preventDefault();
        this.canvas.cancel();
      }
      return;
    }
    if (modified) {
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        this.history(key === 'y' || event.shiftKey ? 'redo' : 'undo');
      } else if (key === 'd' && this.model.selected) {
        event.preventDefault();
        this.duplicate();
      }
      return;
    }

    const selected = this.model.selected;
    const arrows = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
    if (selected && arrows[key]) {
      event.preventDefault();
      const [dx, dy] = arrows[key];
      const settings = this.model.board.settings;
      const step = event.shiftKey || !settings.snapToGrid ? 1 : settings.gridSize;
      if (this.change(selected, {
        x: clamp(selected.x + dx * step, -GEOMETRY_LIMIT, GEOMETRY_LIMIT),
        y: clamp(selected.y + dy * step, -GEOMETRY_LIMIT, GEOMETRY_LIMIT)
      })) this.canvas.reveal(selected);
      return;
    }
    if (event.repeat) return;
    const actions = {
      r: () => this.add('room'), o: () => this.objectDialog.showModal(), v: () => this.mode('select'),
      h: () => this.mode('pan'), t: () => this.rotate(), f: () => this.canvas.fit(),
      escape: () => this.select(null), delete: () => this.remove(), backspace: () => this.remove()
    };
    if (event.code === 'Space' && !event.target.closest('button')) {
      event.preventDefault();
      this.canvas.setSpace(true);
    } else if (Object.hasOwn(actions, key)) {
      event.preventDefault();
      actions[key]();
    }
  }

  select(entity) {
    if (this.model.selected === entity) return;
    this.model.select(entity);
    this.canvas.paintSelection();
    this.updateLayerSelection();
    this.renderProperties(entity);
    this.save();
  }

  add(type, preset) {
    const board = this.model.board;
    const group = board[type + 's'];
    const firstEntity = !board.rooms.length && !board.objects.length;
    const room = type === 'object' && this.model.selected?.type === 'room' ? this.model.selected : null;
    const { width, height } = preset ?? ROOM_SIZE;
    const center = this.canvas.visibleCenter();
    const stagger = (group.length % 5) * 12;
    let x = center.x - width / 2 + stagger;
    let y = center.y - height / 2 + stagger;
    if (type === 'room' && group.length) {
      const touching = group.filter(entity => {
        const size = dimensions(entity);
        return x < entity.x + size.width && x + width > entity.x && y < entity.y + size.height && y + height > entity.y;
      });
      if (touching.length) x = group.reduce((right, entity) => Math.max(right, entity.x + dimensions(entity).width), x) + 20;
    }

    if (firstEntity) [x, y] = [0, 0];
    const grid = board.settings.snapToGrid ? board.settings.gridSize : 1;
    const position = value => clamp(Math.round(value / grid) * grid, -GEOMETRY_LIMIT, GEOMETRY_LIMIT);
    let placement = { x: position(x), y: position(y) };
    if (room) {
      const size = dimensions(room);
      const placeInside = (start, span, length) => {
        const inset = (span - length) / 2;
        const proposed = start + inset + clamp(stagger, 0, Math.max(0, inset));
        const snapped = position(proposed);
        const midpoint = snapped + length / 2;
        return midpoint >= start && midpoint < start + span
          ? snapped
          : clamp(proposed, -GEOMETRY_LIMIT, GEOMETRY_LIMIT);
      };
      placement = { x: placeInside(room.x, size.width, width), y: placeInside(room.y, size.height, height), roomId: room.id };
    }
    if (this.search.value) this.search.value = '';
    const entity = this.model.insert(type, { ...preset, ...placement });
    this.mode('select');
    this.commit();
    if (firstEntity) this.canvas.fit();
    else this.canvas.reveal(entity);
  }

  duplicate() {
    const entity = this.model.selected;
    if (!entity) return;
    const offset = this.model.board.settings.snapToGrid ? this.model.board.settings.gridSize * 2 : 20;
    const copy = this.model.insert(entity.type, {
      x: clamp(entity.x + offset, -GEOMETRY_LIMIT, GEOMETRY_LIMIT),
      y: clamp(entity.y + offset, -GEOMETRY_LIMIT, GEOMETRY_LIMIT)
    }, entity);
    if (this.search.value) this.search.value = '';
    this.commit();
    this.canvas.reveal(copy);
  }

  rotate() {
    const entity = this.model.selected;
    if (entity) this.change(entity, { rotation: (entity.rotation + 90) % 360 });
  }

  remove() {
    const entity = this.model.selected;
    if (!entity) return;
    if ($('#inspector-fields').contains(document.activeElement)) {
      if (this.mobile.matches) $('.drawer-open .drawer-close').focus();
      else this.canvas.viewport.focus();
    }
    this.model.remove(entity);
    this.commit();
    this.toast(`Deleted ${entity.name}. You can undo this.`);
  }

  change(entity, changes) {
    if (!this.model.update(entity, changes)) return false;
    this.commit();
    return true;
  }

  history(direction) {
    const entry = this.model.step(direction);
    if (!entry) return;
    this.commit();
    if (entry.reframe) this.canvas.fit();
    else if (this.model.selected) this.canvas.reveal(this.model.selected);
  }

  commit() {
    this.render();
    this.save();
  }

  render() {
    const board = this.model.board;
    const { snapToGrid, gridSize } = board.settings;
    const rooms = board.rooms.length;
    const objects = board.objects.length;
    if (this.boardName.value !== board.name) this.boardName.value = board.name;
    $('#board-count').textContent = `${rooms} ${rooms === 1 ? 'room' : 'rooms'} · ${objects} ${objects === 1 ? 'object' : 'objects'}`;
    $('#grid-label').textContent = `Grid: ${gridSize} units`;
    $('#empty-board').hidden = Boolean(rooms + objects);
    $('#snap').setAttribute('aria-pressed', snapToGrid);
    $('#undo').disabled = !this.model.past.length;
    $('#redo').disabled = !this.model.future.length;
    this.canvas.render();
    this.canvas.paintView();
    this.renderLayers();
    this.renderProperties(this.model.selected);
    if (this.dataDialog.open) this.renderJSON();
  }

  renderLayers() {
    const search = this.search.value.trim().toLowerCase();
    const focused = document.activeElement?.dataset.layer;
    this.layerList.replaceChildren();
    let matches = 0;
    for (const [type, label, entities] of [
      ['room', 'Rooms', this.model.board.rooms],
      ['object', 'Objects', this.model.board.objects]
    ]) {
      const items = entities.filter(entity => entity.name.toLowerCase().includes(search));
      if (search && !items.length) continue;
      matches += items.length;
      const section = document.createElement('section');
      section.className = 'layer-group';
      const heading = document.createElement('h3');
      heading.textContent = label;
      const count = document.createElement('span');
      count.textContent = items.length;
      heading.append(count);
      section.append(heading);
      for (const entity of items) section.append(this.layerButton(entity, type));
      this.layerList.append(section);
    }
    if (!matches) {
      const empty = document.createElement('p');
      empty.className = 'layer-empty';
      empty.textContent = search ? 'No layers match your search.' : 'Rooms and objects appear here.';
      this.layerList.append(empty);
    }
    this.updateLayerSelection();
    if (focused) {
      const button = [...this.layerList.querySelectorAll('[data-layer]')].find(item => item.dataset.layer === focused);
      (button ?? this.search).focus({ preventScroll: true });
    }
  }

  layerButton(entity, type) {
    const button = document.createElement('button');
    button.className = 'layer-item';
    button.dataset.layer = entity.id;
    const mark = document.createElement('span');
    mark.className = 'layer-icon';
    mark.innerHTML = type === 'room' ? icon('room') : '';
    if (type === 'object') {
      mark.classList.add('object-mark');
      mark.style.setProperty('--swatch', entity.color);
    }
    const name = document.createElement('span');
    name.className = 'layer-name';
    name.textContent = entity.name;
    const size = document.createElement('span');
    size.className = 'layer-size';
    const { width, height } = dimensions(entity);
    size.textContent = `${formatNumber(width)} × ${formatNumber(height)}`;
    button.append(mark, name, size);
    return button;
  }

  updateLayerSelection() {
    for (const button of this.layerList.querySelectorAll('[data-layer]')) {
      button.setAttribute('aria-pressed', button.dataset.layer === this.model.board.selection.selectedId);
    }
  }

  renderProperties(entity) {
    $('#inspector-fields').hidden = !entity;
    $('#inspector-empty').hidden = Boolean(entity);
    if (!entity) return;
    const object = entity.type === 'object';
    $('#selection-name').textContent = entity.name;
    const room = object && this.model.board.rooms.find(item => item.id === entity.roomId);
    $('#selection-type').textContent = room ? `Object · ${room.name}` : object ? 'Object' : 'Room';
    $('#selection-icon').innerHTML = icon(entity.type);
    $('#selection-icon').classList.toggle('object-selection', object);
    $('#selection-icon').style.setProperty('--swatch', entity.color);
    $('#rotation-value').textContent = `${entity.rotation}°`;
    $('#color-section').hidden = !object;
    this.renderValues(entity);
    if (object) {
      $('#color-picker').value = entity.color;
      for (const button of all('#swatches button')) button.setAttribute('aria-pressed', button.dataset.color === entity.color);
    }
  }

  renderValues(entity, preview = {}) {
    const values = { ...entity, ...dimensions(entity), ...preview };
    for (const field of this.fields) {
      const value = String(values[field.dataset.property] ?? '');
      if (field.value !== value) field.value = value;
    }
  }

  updateZoom(scale, minimum) {
    $('#zoom-value').textContent = `${Math.round(scale * 100)}%`;
    $('#zoom-in').disabled = scale >= MAX_ZOOM;
    $('#zoom-out').disabled = scale <= minimum;
  }

  renderJSON() {
    $('#json-view').textContent = JSON.stringify(this.model.board, null, 2);
  }

  replace(board, message) {
    this.canvas.cancel();
    this.model.replace(board);
    this.search.value = '';
    this.dataDialog.close();
    if (this.drawer) this.setDrawer('');
    this.commit();
    this.canvas.fit();
    this.toast(message);
  }

  async import(file) {
    const request = this.importRequest = (this.importRequest ?? 0) + 1;
    try {
      const board = decodeBoard(JSON.parse(await file.text()));
      if (request === this.importRequest) this.replace(board, `Imported ${file.name}.`);
    } catch (error) {
      if (request === this.importRequest) this.toast(`Import failed. ${error.message}`);
    }
  }

  export() {
    const blob = new Blob([JSON.stringify(this.model.board, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (this.model.board.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'room-plan') + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toast('Board exported.');
  }

  toast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { toast.hidden = true; }, 4600);
  }
}

function formatNumber(value) {
  return Math.round(value * 100) / 100;
}

new Roomboard();
