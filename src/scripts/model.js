'use strict';

const BOARD_KEY = 'roomboard.board.v1';
const COLORS = ['#77938F', '#B78C70', '#8399BB', '#A19ABB', '#C9AC78', '#B47D88'];
const SHAPES = new Set(['sofa', 'rug', 'table', 'chair', 'plant', 'counter', 'dining', 'bed', 'wardrobe', 'shower', 'vanity', 'toilet']);
const GEOMETRY_LIMIT = 1000000;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeColor(value) {
  if (typeof value !== 'string' || !/^#?(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value.trim())) return null;
  const hex = value.trim().replace(/^#/, '').toUpperCase();
  return '#' + (hex.length === 3 ? [...hex].map(char => char.repeat(2)).join('') : hex);
}

function boardNumber(value, min = -GEOMETRY_LIMIT) {
  if (typeof value === 'string' && value.trim()) value = Number(value);
  return Number.isFinite(value) && value >= min && value <= GEOMETRY_LIMIT ? value : null;
}

function dimensions(entity) {
  return entity.rotation % 180 === 0
    ? { width: entity.width, height: entity.height }
    : { width: entity.height, height: entity.width };
}

function originalSize(entity, size) {
  return dimensions({ ...size, rotation: entity.rotation });
}

function blankBoard() {
  return {
    name: 'Untitled plan',
    rooms: [],
    objects: [],
    settings: { gridSize: 10, snapToGrid: true },
    selection: { selectedId: null, selectedType: null },
    counters: { rooms: 0, objects: 0 }
  };
}

function exampleBoard() {
  const board = blankBoard();
  board.name = 'Apartment plan';
  board.rooms = [
    ['living', 'Living Room', 0, 0, 318, 228],
    ['kitchen', 'Kitchen', 324, 0, 222, 228],
    ['bedroom', 'Bedroom', 0, 234, 318, 192],
    ['bathroom', 'Bathroom', 324, 234, 222, 192]
  ].map(([id, name, x, y, width, height]) => ({ id, type: 'room', name, x, y, width, height, rotation: 0, color: '#FFFFFF' }));
  board.objects = [
    ['rug', 'Area Rug', 57, 108, 191, 98, '#657E81'],
    ['sofa', 'Sofa', 49, 54, 160, 67, '#77938F'],
    ['chair', 'Armchair', 243, 67, 48, 49, '#B78C70'],
    ['table', 'Coffee Table', 104, 133, 95, 45, '#B78C70'],
    ['plant', 'Plant', 27, 179, 32, 32, '#89A995'],
    ['counter', 'Kitchen Counter', 346, 51, 177, 45, '#B5A58B'],
    ['dining', 'Dining Table', 380, 128, 110, 66, '#B78C70'],
    ['bed', 'Queen Bed', 60, 284, 119, 118, '#8399BB'],
    ['wardrobe', 'Wardrobe', 215, 286, 74, 52, '#A49A8E'],
    ['shower', 'Shower', 454, 285, 69, 113, '#7B9B9C'],
    ['vanity', 'Vanity', 346, 284, 68, 38, '#A5AEB3'],
    ['toilet', 'Toilet', 357, 351, 39, 45, '#A5AEB3']
  ].map(([shape, name, x, y, width, height, color]) => ({
    id: shape, type: 'object', name, x, y, width, height, color, shape, rotation: 0
  }));
  board.selection = { selectedId: 'living', selectedType: 'room' };
  board.counters = { rooms: board.rooms.length, objects: board.objects.length };
  return board;
}

function decodeBoard(data) {
  if (!data || !Array.isArray(data.rooms) || !Array.isArray(data.objects)) {
    throw new Error('The file must contain rooms and objects arrays.');
  }

  const board = blankBoard();
  const ids = new Set();
  for (const type of ['room', 'object']) {
    const group = type + 's';
    board[group] = data[group].map((entry, index) => {
      const id = entry?.id;
      const name = entry?.name;
      if (typeof id !== 'string' || !id.trim() || ids.has(id) || typeof name !== 'string') {
        throw new Error(`${type} ${index + 1} must have a unique ID and a name.`);
      }
      const entity = { id, type, name: name.trim() || `${type === 'room' ? 'Room' : 'Object'} ${index + 1}` };
      for (const property of ['x', 'y', 'width', 'height']) {
        const minimum = property === 'width' || property === 'height' ? 0.01 : -GEOMETRY_LIMIT;
        entity[property] = boardNumber(entry[property], minimum);
        if (entity[property] === null) throw new Error(`Invalid ${property} for “${entity.name}”.`);
      }
      const rotation = boardNumber(entry.rotation ?? 0);
      if (rotation === null || rotation % 90) throw new Error(`Invalid rotation for “${entity.name}”.`);
      entity.rotation = (rotation % 360 + 360) % 360;
      entity.color = type === 'room' ? '#FFFFFF' : normalizeColor(entry.color) || COLORS[0];
      if (type === 'object' && SHAPES.has(entry.shape)) entity.shape = entry.shape;
      for (const property of ['created', 'modified']) {
        if (typeof entry[property] === 'string') entity[property] = entry[property];
      }
      ids.add(id);
      return entity;
    });

    const counter = data.counters?.[group];
    board.counters[group] = Number.isSafeInteger(counter) && counter < Number.MAX_SAFE_INTEGER
      ? Math.max(counter, board[group].length)
      : board[group].length;
  }

  board.name = typeof data.name === 'string' && data.name.trim() ? data.name.trim() : board.name;
  const grid = boardNumber(data.settings?.gridSize ?? data.snapGrid, 1);
  board.settings.gridSize = grid === null ? 10 : grid;
  board.settings.snapToGrid = data.settings?.snapToGrid !== false;
  const selected = [...board.rooms, ...board.objects].find(entity => entity.id === data.selection?.selectedId);
  if (selected) board.selection = { selectedId: selected.id, selectedType: selected.type };
  return board;
}

class BoardModel {
  constructor(board) {
    this.board = board;
    this.past = [];
    this.future = [];
  }

  get entities() {
    return [...this.board.rooms, ...this.board.objects];
  }

  get selected() {
    return this.entities.find(entity => entity.id === this.board.selection.selectedId) ?? null;
  }

  select(entity) {
    this.board.selection = { selectedId: entity?.id ?? null, selectedType: entity?.type ?? null };
  }

  checkpoint(reframe = false) {
    this.past.push({ snapshot: JSON.stringify(this.board), reframe });
    if (this.past.length > 60) this.past.shift();
    this.future.length = 0;
  }

  step(direction) {
    const [from, to] = direction === 'undo' ? [this.past, this.future] : [this.future, this.past];
    if (!from.length) return null;
    const entry = from.pop();
    to.push({ snapshot: JSON.stringify(this.board), reframe: entry.reframe });
    this.board = JSON.parse(entry.snapshot);
    return entry;
  }

  replace(board) {
    this.checkpoint(true);
    this.board = board;
  }

  update(entity, changes) {
    if (Object.entries(changes).every(([key, value]) => entity[key] === value)) return false;
    this.checkpoint();
    Object.assign(entity, changes, { modified: new Date().toISOString() });
    return true;
  }

  insert(type, properties, source) {
    this.checkpoint();
    const group = type + 's';
    const count = ++this.board.counters[group];
    const stamp = new Date().toISOString();
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const entity = {
      width: type === 'room' ? 200 : 64,
      height: type === 'room' ? 150 : 48,
      color: type === 'room' ? '#FFFFFF' : COLORS[(count - 1) % COLORS.length],
      rotation: 0,
      ...source,
      ...properties,
      id: `${type}-${id}`,
      type,
      name: (source ? `${source.name.slice(0, 75)} copy` : `${type === 'room' ? 'Room' : 'Object'} ${count}`),
      created: stamp,
      modified: stamp
    };
    this.board[group].push(entity);
    this.select(entity);
    return entity;
  }

  remove(entity) {
    this.checkpoint();
    const group = this.board[entity.type + 's'];
    group.splice(group.indexOf(entity), 1);
    this.select(null);
  }
}
