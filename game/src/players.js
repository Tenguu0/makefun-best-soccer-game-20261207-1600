import { H, PLAYER_R, PLAYER_SPEED, PITCH, SPRINT_MULT, STAMINA_DRAIN, STAMINA_REGEN, W } from './config.js';

const formation = [
  { x: 110, y: H / 2, role: 'goalkeeper' },
  { x: 330, y: 220, role: 'outfield' },
  { x: 420, y: 340, role: 'outfield' },
  { x: 420, y: 470, role: 'outfield' },
  { x: 540, y: 360, role: 'outfield' }
];

export function createPlayers() {
  const players = [];
  for (let team = 0; team < 2; team += 1) {
    for (let index = 0; index < formation.length; index += 1) {
      const spot = formation[index];
      const direction = team === 0 ? 1 : -1;
      players.push({
        team,
        number: index === 0 ? 1 : index + 6,
        role: spot.role,
        x: team === 0 ? spot.x : W - spot.x,
        y: spot.y,
        vx: 0,
        vy: 0,
        stamina: 1,
        facing: direction,
        formationX: team === 0 ? spot.x : W - spot.x,
        formationY: spot.y
      });
    }
  }
  return players;
}

export function movePlayer(player, targetX, targetY, dt, sprinting = false, speedMult = 1) {
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const distance = Math.hypot(dx, dy);
  const canSprint = sprinting && player.stamina > 0.03;
  const speed = PLAYER_SPEED * (canSprint ? SPRINT_MULT : 1) * speedMult;
  const travel = Math.min(distance, speed * dt);
  if (distance > 0.001) {
    player.vx = dx / distance * (dt ? travel / dt : 0);
    player.vy = dy / distance * (dt ? travel / dt : 0);
    player.x += dx / distance * travel;
    player.y += dy / distance * travel;
    if (Math.abs(dx) > 1) player.facing = Math.sign(dx);
  } else {
    player.vx = 0;
    player.vy = 0;
  }
  player.stamina = Math.max(0, Math.min(1, player.stamina + (canSprint ? -STAMINA_DRAIN : STAMINA_REGEN) * dt));
  player.x = Math.max(PITCH.left + PLAYER_R, Math.min(PITCH.right - PLAYER_R, player.x));
  player.y = Math.max(PITCH.top + PLAYER_R, Math.min(PITCH.bottom - PLAYER_R, player.y));
}

export function nearestPlayer(players, x, y, team) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const player of players) {
    if (player.team !== team || player.role === 'goalkeeper') continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance < nearestDistance) { nearest = player; nearestDistance = distance; }
  }
  return nearest;
}
