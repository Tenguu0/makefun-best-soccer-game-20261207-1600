import { MATCH_SECONDS, W, H } from './config.js';
import { makeBall } from './physics.js';
import { createPlayers, nearestPlayer } from './players.js';
import { cheerSound, whistle } from './audio.js';

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshMatch() {
  const match = {
    scene: 'START', paused: false, muted: false, clock: 0, score: [0, 0],
    ball: makeBall(), players: createPlayers(), controlled: null, goalTimer: 0,
    cheer: 0, lastScorer: null, seed: 1, random: mulberry32(1)
  };
  match.controlled = nearestPlayer(match.players, W / 2, H / 2, 0);
  return match;
}

export function kickoff(match) {
  match.players = createPlayers();
  match.ball = makeBall(W / 2, H / 2);
  match.controlled = nearestPlayer(match.players, match.ball.x, match.ball.y, 0);
  match.scene = 'PLAY';
  match.paused = false;
  match.goalTimer = 0;
  whistle();
}

export function scoreGoal(match, scoringTeam) {
  match.score[scoringTeam] += 1;
  match.scene = 'GOAL';
  match.goalTimer = 2.8;
  match.cheer = 1;
  match.lastScorer = scoringTeam;
  whistle();
  cheerSound();
}

export function updateMatch(match, dt) {
  if (match.paused) return;
  match.cheer = Math.max(0, match.cheer - dt * 0.36);
  if (match.scene === 'PLAY') {
    match.clock = Math.min(MATCH_SECONDS, match.clock + dt);
    if (match.clock >= MATCH_SECONDS) {
      match.scene = 'FULLTIME';
      whistle();
    }
  } else if (match.scene === 'GOAL') {
    match.goalTimer -= dt;
    if (match.goalTimer <= 0) kickoff(match);
  }
}

export function restartMatch() {
  return freshMatch();
}
