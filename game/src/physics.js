import { BALL_CAP, BALL_R, CURL_STRENGTH, FRICTION, GOAL_MOUTH, PITCH, SHOT_POWER } from './config.js';

export function makeBall(x = 640, y = 375) {
  return { x, y, vx: 0, vy: 0, z: 0, vz: 0, spin: 0 };
}

export function impulse(ball, dx, dy, power, isShot) {
  const length = Math.hypot(dx, dy) || 1;
  ball.vx = dx / length * Math.min(power, BALL_CAP);
  ball.vy = dy / length * Math.min(power, BALL_CAP);
  ball.z = 0;
  ball.vz = isShot ? 155 : 25;
  ball.spin = isShot ? 1 : 0;
}

export function stepBall(ball, dt, curlDirection = 0) {
  const cappedStep = Math.min(dt, 1 / 30);
  if (curlDirection && ball.spin > 0 && ball.z > 0) {
    const angle = curlDirection * CURL_STRENGTH * cappedStep;
    const nextVx = ball.vx * Math.cos(angle) - ball.vy * Math.sin(angle);
    ball.vy = ball.vx * Math.sin(angle) + ball.vy * Math.cos(angle);
    ball.vx = nextVx;
  }
  ball.x += ball.vx * cappedStep;
  ball.y += ball.vy * cappedStep;
  ball.z += ball.vz * cappedStep;
  ball.vz -= 420 * cappedStep;
  if (ball.z < 0) { ball.z = 0; ball.vz = 0; }
  const drag = Math.pow(FRICTION, cappedStep * 60);
  ball.vx *= drag;
  ball.vy *= drag;
  ball.spin = Math.max(0, ball.spin - cappedStep * 0.8);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL_CAP) { ball.vx *= BALL_CAP / speed; ball.vy *= BALL_CAP / speed; }
  const mouthTop = (PITCH.top + PITCH.bottom - GOAL_MOUTH) / 2;
  const mouthBottom = mouthTop + GOAL_MOUTH;
  const inMouth = ball.y > mouthTop && ball.y < mouthBottom;
  if (ball.x - BALL_R <= PITCH.left && inMouth) return 1;
  if (ball.x + BALL_R >= PITCH.right && inMouth) return 0;
  if (ball.y - BALL_R < PITCH.top || ball.y + BALL_R > PITCH.bottom) {
    ball.y = Math.max(PITCH.top + BALL_R, Math.min(PITCH.bottom - BALL_R, ball.y));
    ball.vy *= -0.72;
  }
  if (ball.x - BALL_R < PITCH.left || ball.x + BALL_R > PITCH.right) {
    ball.x = Math.max(PITCH.left + BALL_R, Math.min(PITCH.right - BALL_R, ball.x));
    ball.vx *= -0.72;
  }
  const postTop = mouthTop;
  const postBottom = mouthBottom;
  for (const postY of [postTop, postBottom]) {
    const distance = Math.hypot(ball.x - (ball.x < 640 ? PITCH.left : PITCH.right), ball.y - postY);
    if (distance < BALL_R + 5) ball.vy *= -0.78;
  }
  return null;
}

export function shootBall(ball, dx, dy) {
  impulse(ball, dx, dy, SHOT_POWER, true);
}
