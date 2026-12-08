import { AI_LEVEL, AI_REACTION, GOAL_MOUTH, H, PLAYER_R, PITCH, SHOT_POWER, W } from './config.js';
import { impulse } from './physics.js';
import { movePlayer, nearestPlayer } from './players.js';

export function runAi(players, ball, dt, controlledPlayer, homeTeam = 0) {
  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  const possessionTeam = closestPossession(players, ball);
  for (const player of players) {
    if (player === controlledPlayer) continue;
    const attacksRight = player.team === 0;
    const ownGoalX = attacksRight ? PITCH.left : PITCH.right;
    if (player.role === 'goalkeeper') {
      const mouthTop = (PITCH.top + PITCH.bottom - GOAL_MOUTH) / 2;
      const mouthBottom = mouthTop + GOAL_MOUTH;
      const mouthCentre = mouthTop + GOAL_MOUTH / 2;
      let targetY = Math.max(mouthTop + 12, Math.min(mouthBottom - 12, mouthCentre + (ball.y - mouthCentre) * 0.7));
      let targetX = ownGoalX + (attacksRight ? 34 : -34);
      if (ballSpeed > 260 && Math.abs(ball.x - ownGoalX) < 130) {
        targetY += Math.sign(ball.y - player.y) * 10;
      }
      movePlayer(player, targetX, targetY, dt, false, 0.5);
      const towardGoal = attacksRight ? ball.vx < 0 : ball.vx > 0;
      if (towardGoal && Math.abs(ball.x - player.x) < 30 && Math.abs(ball.y - player.y) < 24 && ball.z < 35) {
        impulse(ball, attacksRight ? 1 : -1, ball.y - player.y, 280, false);
      }
      continue;
    }
    const defending = possessionTeam !== null && possessionTeam !== player.team;
    let targetX = player.formationX;
    let targetY = player.formationY;
    if (defending) {
      const marker = nearestPlayer(players, ball.x, ball.y, player.team);
      if (marker === player || Math.hypot(ball.x - player.x, ball.y - player.y) < 210) {
        targetX = ball.x;
        targetY = ball.y;
      } else {
        targetX += (ball.x - W / 2) * 0.18;
        targetY += (ball.y - H / 2) * 0.16;
      }
    } else {
      const forward = attacksRight ? 1 : -1;
      targetX += (ball.x - W / 2) * 0.2 + forward * 60;
      targetY += (ball.y - H / 2) * 0.14;
      if (possessionTeam === player.team && Math.abs(player.y - ball.y) < 175) targetX += forward * 70;
    }
    targetX = Math.max(PITCH.left + PLAYER_R, Math.min(PITCH.right - PLAYER_R, targetX));
    targetY = Math.max(PITCH.top + PLAYER_R, Math.min(PITCH.bottom - PLAYER_R, targetY));
    movePlayer(player, targetX, targetY, dt, false);
  }
  const chaser = nearestPlayer(players, ball.x, ball.y, homeTeam === 0 ? 1 : 0);
  if (chaser && Math.hypot(chaser.x - ball.x, chaser.y - ball.y) < 44 && ball.z < 22 && Math.floor(ball.x + ball.y) % 19 < AI_LEVEL * dt * 57) {
    const goalX = chaser.team === 0 ? PITCH.right : PITCH.left;
    if (Math.abs(goalX - ball.x) < 450) {
      const roll = Math.random();
      const aimY = roll < 0.4 ? H / 2 : roll < 0.7 ? 312 + Math.random() * 14 : 424 + Math.random() * 14;
      impulse(ball, goalX - ball.x, aimY - ball.y, SHOT_POWER * 0.72, true);
    }
    else impulse(ball, goalX - ball.x, H / 2 - ball.y, 240, false);
  }
  for (const player of players) {
    if (player.team === homeTeam || player.role === 'goalkeeper') continue;
    if (Math.hypot(player.x - ball.x, player.y - ball.y) < 36 && ball.z < 18 && Math.floor(player.x + player.y + ball.x) % 47 < AI_REACTION * dt * 47) {
      impulse(ball, (player.team === 0 ? 1 : -1), H / 2 - ball.y, 210, false);
    }
  }
}

function closestPossession(players, ball) {
  let distance = 55;
  let team = null;
  for (const player of players) {
    const nextDistance = Math.hypot(player.x - ball.x, player.y - ball.y);
    if (nextDistance < distance) { distance = nextDistance; team = player.team; }
  }
  return team;
}
