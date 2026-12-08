import { H, W } from './config.js';
import { runAi } from './ai.js';
import { freshMatch, kickoff, mulberry32 } from './match.js';
import { impulse, makeBall } from './physics.js';
import { movePlayer, nearestPlayer } from './players.js';

export function stageShot(name, match = freshMatch()) {
  match.seed = 1;
  match.random = mulberry32(match.seed);
  if (name === 'start') {
    match.scene = 'START';
    match.ball = makeBall();
    return match;
  }
  if (name === 'play') {
    kickoff(match);
    for (let frame = 0; frame < 14 * 60; frame += 1) {
      const dt = 1 / 60;
      const player = match.controlled;
      const distance = Math.hypot(match.ball.x - player.x, match.ball.y - player.y);
      movePlayer(player, match.ball.x, match.ball.y, dt, distance > 80);
      if (distance < 35 && frame % 70 === 0) impulse(match.ball, W - match.ball.x, H / 2 - match.ball.y, 540, true);
      runAi(match.players, match.ball, dt, player, 0);
      const goal = moveBallForShot(match.ball, dt);
      if (goal !== null) {
        match.score[goal] += 1;
        match.ball = makeBall(goal === 0 ? 1190 : 90, H / 2);
      }
      match.clock += dt;
    }
    match.clock = 28;
    match.scene = 'PLAY';
    for (let i = 0; i < match.players.length; i += 1) {
      for (let j = i + 1; j < match.players.length; j += 1) {
        const a = match.players[i], b = match.players[j];
        const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy);
        if (distance < 30) {
          const angle = Math.atan2(dy, dx) || (i % 2 ? Math.PI : 0);
          const push = (30 - distance) / 2 + 1;
          a.x -= Math.cos(angle) * push; a.y -= Math.sin(angle) * push;
          b.x += Math.cos(angle) * push; b.y += Math.sin(angle) * push;
        }
      }
    }
    return match;
  }
  if (name === 'goal') {
    match.score = [1, 0];
    match.scene = 'GOAL';
    match.goalTimer = 30;
    match.clock = 28;
    match.cheer = 1;
    match.lastScorer = 0;
    match.ball = makeBall(1220, H / 2);
    return match;
  }
  if (name === 'end') {
    match.score = [3, 2];
    match.clock = 120;
    match.scene = 'FULLTIME';
    match.ball = makeBall();
    return match;
  }
  return match;
}

function moveBallForShot(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= 0.986;
  ball.vy *= 0.986;
  if (ball.x > 1200) return 0;
  if (ball.x < 80) return 1;
  if (ball.y < 110 || ball.y > 640) ball.vy *= -1;
  return null;
}
