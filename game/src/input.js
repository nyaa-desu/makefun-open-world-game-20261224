// Keyboard and mouse input: WASD/arrows, Shift sprint, E interact, F mount, M map, Q quests.
export function createInput(canvas) {
  const input = {
    up: false, down: false, left: false, right: false, sprint: false,
    pressed: new Set(), mouseX: 640, mouseY: 300, mouseDown: false, clicked: false,
  };
  const keyMap = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
  };
  window.addEventListener('keydown', (e) => {
    if (keyMap[e.code]) { input[keyMap[e.code]] = true; e.preventDefault(); }
    if (!e.repeat) input.pressed.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { if (keyMap[e.code]) input[keyMap[e.code]] = false; });
  canvas.addEventListener('mousemove', (e) => { input.mouseX = e.clientX; input.mouseY = e.clientY; });
  canvas.addEventListener('mousedown', (e) => { input.mouseX = e.clientX; input.mouseY = e.clientY; input.mouseDown = true; input.clicked = true; });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  input.consume = (code) => { const had = input.pressed.has(code); input.pressed.delete(code); return had; };
  input.endFrame = () => { input.pressed.clear(); input.clicked = false; };
  return input;
}

export const CONTROLS_HINT = 'WASD move · Shift sprint · E interact · F mount / sail · M map · Q quests · Space hop · P pause';

export const ACTION_KEYS = ['KeyE', 'KeyF', 'KeyM', 'KeyQ', 'KeyP', 'KeyN', 'KeyR', 'Space', 'Enter', 'Escape'];
