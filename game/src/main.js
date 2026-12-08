import { BALL_R, H, PASS_POWER, PLAYER_R, SHOT_POWER, W } from './config.js';
import { attachInput, endInput, held, mouseState, tapped } from './input.js';
import { cheerSound, clickSound, kickSound, setMuted, whistle } from './audio.js';
import { runAi } from './ai.js';
import { freshMatch, kickoff, mulberry32, restartMatch, scoreGoal, updateMatch } from './match.js';
import { draw } from './render.js';
import { impulse, stepBall } from './physics.js';
import { movePlayer, nearestPlayer } from './players.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
attachInput(canvas);
let match = freshMatch();
const url = new URL(window.location.href);
const shotName = url.searchParams.get('shot');
const seed = Number(url.searchParams.get('seed') || 1);
match.seed = Number.isFinite(seed) ? seed : 1;
match.random = mulberry32(match.seed);
if (shotName) match = stageShot(shotName, match);
let previousTime = 0;
let accumulator = 0;
let elapsed = 0;
let lastPossession = null;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function startAudio() {
  whistle();
  setMuted(match.muted);
  window.removeEventListener('pointerdown', startAudio);
  window.removeEventListener('keydown', startAudio);
}
window.addEventListener('pointerdown', startAudio, { once: true });
window.addEventListener('keydown', startAudio, { once: true });

function frame(now) {
  const frameDelta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
  previousTime = now;
  elapsed += frameDelta;
  accumulator += frameDelta;
  while (accumulator >= 1 / 60) {
    updateGame(1 / 60);
    accumulator -= 1 / 60;
  }
  draw(ctx, match, elapsed);
  endInput();
  requestAnimationFrame(frame);
}

function updateGame(dt) {
  const mouse = mouseState();
  if (tapped('m')) {
    match.muted = !match.muted;
    setMuted(match.muted);
    clickSound();
  }
  if (match.scene === 'START' && (tapped('Enter') || mouse.clicked)) {
    clickSound();
    kickoff(match);
  } else if (match.scene === 'FULLTIME' && (tapped('Enter') || mouse.clicked)) {
    match = restartMatch();
    clickSound();
  }
  if (match.scene === 'PLAY' && tapped('p')) {
    match.paused = !match.paused;
    clickSound();
  }
  if (match.paused) return;
  if (match.scene !== 'PLAY') {
    updateMatch(match, dt);
    return;
  }
  match.curlHint = Math.max(0, (match.curlHint || 0) - dt);
  const possession = nearestPossessor(match);
  if (possession !== lastPossession && possession !== null) {
    match.controlled = nearestPlayer(match.players, match.ball.x, match.ball.y, 0);
    lastPossession = possession;
  }
  if (tapped('Tab')) match.controlled = nextControlled(match);
  const player = match.controlled;
  const moveX = Number(held('d', 'ArrowRight')) - Number(held('a', 'ArrowLeft'));
  const moveY = Number(held('s', 'ArrowDown')) - Number(held('w', 'ArrowUp'));
  const moving = moveX !== 0 || moveY !== 0;
  const sprinting = held('Shift') && moving;
  if (moving) movePlayer(player, player.x + moveX * 200, player.y + moveY * 200, dt, sprinting);
  if (Math.hypot(player.x - match.ball.x, player.y - match.ball.y) < PLAYER_R + BALL_R + 8 && match.ball.z < 25) {
    match.ball.vx += player.vx * 0.13;
    match.ball.vy += player.vy * 0.13;
  }
  if (tapped('Space')) shoot(player);
  if (tapped('x')) pass(player);
  runAi(match.players, match.ball, dt, player, 0);
  const curlDirection = held('ArrowLeft') ? -1 : held('ArrowRight') ? 1 : 0;
  const scored = stepBall(match.ball, dt, match.ball.spin > 0 ? curlDirection : 0);
  if (scored !== null) scoreGoal(match, scored);
  updateMatch(match, dt);
}

function nearestPossessor(currentMatch) {
  let nearest = null;
  let bestDistance = 38;
  for (const player of currentMatch.players) {
    const distance = Math.hypot(player.x - currentMatch.ball.x, player.y - currentMatch.ball.y);
    if (distance < bestDistance) { bestDistance = distance; nearest = player.team; }
  }
  return nearest;
}

function nextControlled(currentMatch) {
  const teammates = currentMatch.players.filter((player) => player.team === 0 && player.role !== 'goalkeeper');
  const currentIndex = teammates.indexOf(currentMatch.controlled);
  return teammates[(currentIndex + 1 + teammates.length) % teammates.length];
}

function shoot(player) {
  let dx = player.facing;
  let dy = 0;
  if (player.vx || player.vy) { dx = player.vx; dy = player.vy; }
  else dx = 1;
  impulse(match.ball, dx, dy, SHOT_POWER, true);
  match.ball.x = player.x + Math.sign(dx || 1) * 18;
  match.ball.y = player.y;
  kickSound();
  match.curlHint = 1.4;
}

function pass(player) {
  const teammate = nearestPlayer(match.players, match.ball.x, match.ball.y, player.team);
  if (!teammate) return;
  impulse(match.ball, teammate.x - match.ball.x, teammate.y - match.ball.y, PASS_POWER, false);
  kickSound();
}

requestAnimationFrame(frame);
