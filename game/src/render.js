import { COLORS, FONT, GOAL_MOUTH, H, PITCH, TEAM_NAMES, W } from './config.js';

export function draw(ctx, match, timeSeconds) {
  drawSky(ctx);
  drawCrowd(ctx, match, timeSeconds);
  drawPitch(ctx);
  drawGoals(ctx);
  for (const player of match.players) drawPlayer(ctx, player, match.controlled === player);
  drawBall(ctx, match.ball);
  drawHud(ctx, match);
  if (match.scene === 'GOAL') drawBanner(ctx, `GOAL! ${TEAM_NAMES[match.lastScorer]}`);
  if (match.scene === 'START') drawPanel(ctx, 'DUSK DERBY', 'Click or press Enter to kick off', 'WASD / arrows move · Space shoot · X pass · Shift sprint · Tab switch');
  if (match.paused) drawPanel(ctx, 'PAUSED', 'Press P to resume', 'The clock is stopped');
  if (match.scene === 'FULLTIME') {
    const result = match.score[0] > match.score[1] ? 'WIN' : match.score[0] === match.score[1] ? 'DRAW' : 'LOSS';
    drawPanel(ctx, 'FULL TIME', `${result}  ·  ${match.score[0]} - ${match.score[1]}`, 'Click or press Enter to restart');
  }
}

function drawSky(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  for (const x of [100, W - 100]) {
    const glow = ctx.createRadialGradient(x, 90, 4, x, 90, 230);
    glow.addColorStop(0, 'rgba(255,245,205,.22)');
    glow.addColorStop(1, 'rgba(255,245,205,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 230, 0, 460, 340);
    ctx.fillStyle = '#fff1c0';
    ctx.fillRect(x - 4, 32, 8, 68);
    ctx.fillRect(x - 30, 30, 60, 8);
  }
}

function drawCrowd(ctx, match, timeSeconds) {
  for (let row = 0; row < 2; row += 1) {
    const yBase = row === 0 ? 64 : 683;
    for (let index = 0; index < 84; index += 1) {
      const x = 48 + index * 14.2;
      const jump = match.cheer * (4 + 4 * Math.sin(timeSeconds * 12 + index));
      ctx.fillStyle = index % 3 === 0 ? COLORS.crowd : index % 2 === 0 ? '#e5a08b' : '#d9e6f5';
      ctx.beginPath();
      ctx.arc(x, yBase - jump, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPitch(ctx) {
  ctx.fillStyle = '#142d2b';
  ctx.fillRect(PITCH.left - 18, PITCH.top - 15, PITCH.right - PITCH.left + 36, PITCH.bottom - PITCH.top + 30);
  const stripeWidth = (PITCH.right - PITCH.left) / 12;
  for (let index = 0; index < 12; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? COLORS.grassA : COLORS.grassB;
    ctx.fillRect(PITCH.left + index * stripeWidth, PITCH.top, stripeWidth + 1, PITCH.bottom - PITCH.top);
  }
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  ctx.beginPath();
  ctx.moveTo(W / 2, PITCH.top);
  ctx.lineTo(W / 2, PITCH.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  drawSpot(ctx, W / 2, H / 2);
  for (const direction of [1, -1]) {
    const goalX = direction === 1 ? PITCH.left : PITCH.right;
    const boxX = direction === 1 ? goalX : goalX - 145;
    const sixX = direction === 1 ? goalX : goalX - 55;
    ctx.strokeRect(boxX, H / 2 - 145, 145, 290);
    ctx.strokeRect(sixX, H / 2 - 78, 55, 156);
    drawSpot(ctx, goalX + direction * 92, H / 2);
    ctx.beginPath();
    ctx.arc(goalX + direction * 92, H / 2, 70, direction === 1 ? -0.9 : Math.PI - 0.9, direction === 1 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }
  for (const x of [PITCH.left, PITCH.right]) {
    for (const y of [PITCH.top, PITCH.bottom]) {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawSpot(ctx, x, y) {
  ctx.fillStyle = COLORS.line;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoals(ctx) {
  const mouthTop = (PITCH.top + PITCH.bottom - GOAL_MOUTH) / 2;
  for (const x of [PITCH.left - 22, PITCH.right]) {
    ctx.fillStyle = 'rgba(245,245,240,.18)';
    ctx.fillRect(x, mouthTop, 22, GOAL_MOUTH);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, mouthTop, 22, GOAL_MOUTH);
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    ctx.lineWidth = 1;
    for (let y = mouthTop + 12; y < mouthTop + GOAL_MOUTH; y += 14) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y); ctx.stroke();
    }
  }
}

function drawPlayer(ctx, player, controlled) {
  const color = player.team === 0 ? COLORS.ember : COLORS.azure;
  ctx.fillStyle = 'rgba(10,20,20,.35)';
  ctx.beginPath(); ctx.ellipse(player.x + 2, player.y + 6, 19, 11, 0, 0, Math.PI * 2); ctx.fill();
  if (controlled) {
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(player.x, player.y, 23, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(player.x, player.y, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = player.team === 0 ? COLORS.emberLight : '#a9dcff';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `bold 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 1);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(player.x + player.facing * 14, player.y - 3); ctx.lineTo(player.x + player.facing * 22, player.y - 7); ctx.stroke();
}

function drawBall(ctx, ball) {
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 5, 10 + ball.z * 0.015, 5 + ball.z * 0.008, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.ball;
  ctx.beginPath(); ctx.arc(ball.x, ball.y - ball.z, 10 + ball.z * 0.012, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#343b47'; ctx.lineWidth = 1.4; ctx.stroke();
}

function drawHud(ctx, match) {
  ctx.fillStyle = 'rgba(12,19,34,.78)'; ctx.fillRect(390, 12, 500, 58);
  ctx.fillStyle = '#fff'; ctx.font = `bold 19px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${TEAM_NAMES[0].toUpperCase()} ${match.score[0]} - ${match.score[1]} ${TEAM_NAMES[1].toUpperCase()}`, W / 2, 32);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText(`${Math.min(90, Math.floor(match.clock / 120 * 90))}'`, W / 2, 54);
  ctx.textAlign = 'left'; ctx.font = `bold 13px ${FONT}`; ctx.fillText('STAMINA', 24, 34);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(24, 42, 180, 14);
  ctx.fillStyle = COLORS.gold; ctx.fillRect(26, 44, 176 * (match.controlled?.stamina ?? 1), 10);
  ctx.textAlign = 'right'; ctx.font = `12px ${FONT}`; ctx.fillStyle = '#fff';
  ctx.fillText('WASD move · Space shoot · X pass · Shift sprint · Tab switch · P pause · M mute', W - 18, H - 18);
  if (match.curlHint > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('Hold ← / → to curl', W - 18, H - 39);
  }
}

function drawBanner(ctx, label) {
  ctx.fillStyle = 'rgba(16,22,34,.82)'; ctx.fillRect(390, 245, 500, 115);
  ctx.fillStyle = COLORS.gold; ctx.font = `900 43px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, W / 2, 302);
}

function drawPanel(ctx, title, subtitle, hint) {
  ctx.fillStyle = 'rgba(10,15,30,.77)'; ctx.fillRect(270, 205, 740, 300);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold; ctx.font = `900 54px ${FONT}`; ctx.fillText(title, W / 2, 285);
  ctx.fillStyle = '#fff'; ctx.font = `bold 23px ${FONT}`; ctx.fillText(subtitle, W / 2, 365);
  ctx.font = `16px ${FONT}`; ctx.fillStyle = '#dbe5f2'; ctx.fillText(hint, W / 2, 425);
}
