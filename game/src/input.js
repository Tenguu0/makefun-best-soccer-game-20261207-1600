const keysDown = new Set();
const keysPressed = new Set();
const mouse = { x: 0, y: 0, clicked: false };
let attachedCanvas = null;

function keyName(event) {
  if (event.code === 'Space') return 'Space';
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') return 'Shift';
  if (event.code === 'Tab') return 'Tab';
  if (event.code === 'Enter') return 'Enter';
  if (event.code === 'KeyW') return 'w';
  if (event.code === 'KeyA') return 'a';
  if (event.code === 'KeyS') return 's';
  if (event.code === 'KeyD') return 'd';
  if (event.code === 'KeyX') return 'x';
  if (event.code === 'KeyP') return 'p';
  if (event.code === 'KeyM') return 'm';
  if (event.code === 'ArrowUp') return 'ArrowUp';
  if (event.code === 'ArrowDown') return 'ArrowDown';
  if (event.code === 'ArrowLeft') return 'ArrowLeft';
  if (event.code === 'ArrowRight') return 'ArrowRight';
  return event.key.toLowerCase();
}

window.addEventListener('keydown', (event) => {
  const name = keyName(event);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(name)) event.preventDefault();
  if (!keysDown.has(name)) keysPressed.add(name);
  keysDown.add(name);
});
window.addEventListener('keyup', (event) => keysDown.delete(keyName(event)));

export function attachInput(canvas) {
  attachedCanvas = canvas;
  canvas.addEventListener('pointermove', updateMouse);
  canvas.addEventListener('pointerdown', (event) => {
    updateMouse(event);
    mouse.clicked = true;
    canvas.focus();
  });
}

function updateMouse(event) {
  if (!attachedCanvas) return;
  const rect = attachedCanvas.getBoundingClientRect();
  mouse.x = (event.clientX - rect.left) / rect.width * 1280;
  mouse.y = (event.clientY - rect.top) / rect.height * 720;
}

export function held(...names) {
  return names.some((name) => keysDown.has(name));
}

export function tapped(...names) {
  return names.some((name) => keysPressed.has(name));
}

export function mouseState() {
  return mouse;
}

export function endInput() {
  keysPressed.clear();
  mouse.clicked = false;
}
