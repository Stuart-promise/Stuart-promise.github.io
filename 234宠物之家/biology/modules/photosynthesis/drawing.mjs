// Plant, sun and cloud artwork adapted from Photosynthesis-Simulation (MIT).
export function drawPlant(ctx) {
  ctx.save();
  ctx.translate(300,350);
  // 1. 绘制花盆 (可爱圆润陶罐)
  ctx.beginPath();
  ctx.moveTo(-68, 0);
  ctx.lineTo(-55, 42);
  ctx.quadraticCurveTo(-25, 52, 0, 52);
  ctx.quadraticCurveTo(25, 52, 55, 42);
  ctx.lineTo(68, 0);
  ctx.fillStyle = "#db8e5c";
  ctx.fill();
  ctx.fillStyle = "#b96f3a";
  ctx.fillRect(-55, 42, 110, 8);
  // 陶罐高光
  ctx.beginPath();
  ctx.moveTo(-50, 5);
  ctx.lineTo(-45, 38);
  ctx.lineTo(-30, 41);
  ctx.lineTo(-35, 4);
  ctx.fillStyle = "#e7a472";
  ctx.fill();
  // 土壤
  ctx.fillStyle = "#5c3a21";
  ctx.beginPath();
  ctx.ellipse(0, -2, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3e2a1a";
  ctx.beginPath();
  ctx.ellipse(-5, -4, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 茎干和叶片

  // 粗壮茎干 (带立体感)
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-7, -118);
  ctx.lineTo(7, -118);
  ctx.lineTo(10, -2);
  ctx.fillStyle = "#568c2e";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-2, -112);
  ctx.lineTo(2, -112);
  ctx.lineTo(4, -2);
  ctx.fillStyle = "#448822";
  ctx.fill();

  // 左叶片 (饱满心形风格)
  ctx.beginPath();
  ctx.moveTo(-6, -110);
  ctx.quadraticCurveTo(-64, -155, -88, -120);
  ctx.quadraticCurveTo(-55, -125, -10, -98);
  ctx.fillStyle = "#6fa83d";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -104);
  ctx.quadraticCurveTo(-42, -138, -68, -122);
  ctx.fillStyle = "#469420";
  ctx.fill();
  // 叶脉
  ctx.beginPath();
  ctx.moveTo(-12, -102);
  ctx.lineTo(-44, -130);
  ctx.strokeStyle = '#2c6a18';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 右叶片
  ctx.beginPath();
  ctx.moveTo(6, -110);
  ctx.quadraticCurveTo(64, -155, 88, -120);
  ctx.quadraticCurveTo(55, -125, 10, -98);
  ctx.fillStyle = "#6fa83d";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -104);
  ctx.quadraticCurveTo(42, -138, 68, -122);
  ctx.fillStyle = "#469420";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -102);
  ctx.lineTo(44, -130);
  ctx.strokeStyle = '#2c6a18';
  ctx.stroke();

  // 新芽
  ctx.beginPath();
  ctx.arc(-28, -125, 6, 0, Math.PI*2);
  ctx.fillStyle = "#cce6b0";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(28, -125, 6, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
}

export function drawSun(ctx,lightIntensity) {
  ctx.save();
  let sunRadius = 28 + (lightIntensity / 100) * 24;
  let sunX = 525, sunY = 68;
  // 光晕深度随光照提升
  ctx.shadowBlur = 26;
  ctx.shadowColor = `rgba(255, 210, 70, ${0.5 + lightIntensity/180})`;
  let sunGrad = ctx.createRadialGradient(sunX-8, sunY-6, 8, sunX, sunY, sunRadius);
  sunGrad.addColorStop(0, '#fff8cf');
  sunGrad.addColorStop(0.6, '#ffdd77');
  sunGrad.addColorStop(1, '#f2b53c');
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI*2);
  ctx.fillStyle = sunGrad;
  ctx.fill();
  // 高光斑点
  ctx.beginPath();
  ctx.arc(sunX-5, sunY-5, sunRadius*0.2, 0, Math.PI*2);
  ctx.fillStyle = '#fffee0';
  ctx.fill();
  // 射线 (强度越高线越多)
  ctx.shadowBlur = 6;
  let rayCount = 10 + Math.floor(lightIntensity / 12);
  for (let i = 0; i < rayCount; i++) {
      let angle = i * Math.PI*2 / rayCount;
      let dx = Math.cos(angle) * (sunRadius+6);
      let dy = Math.sin(angle) * (sunRadius+6);
      ctx.beginPath();
      ctx.moveTo(sunX + dx*0.5, sunY + dy*0.5);
      ctx.lineTo(sunX + dx*1.6, sunY + dy*1.6);
      ctx.lineWidth = 3 + (lightIntensity/80);
      ctx.strokeStyle = `rgba(255, 210, 80, ${0.5 + lightIntensity/150})`;
      ctx.stroke();
  }
  ctx.restore();
}

export function drawClouds(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffffffcc';
  ctx.beginPath();
  ctx.ellipse(80, 55, 40, 30, 0, 0, Math.PI*2);
  ctx.ellipse(120, 45, 48, 34, 0, 0, Math.PI*2);
  ctx.ellipse(155, 55, 38, 28, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(470, 130, 45, 32, 0, 0, Math.PI*2);
  ctx.ellipse(510, 122, 52, 36, 0, 0, Math.PI*2);
  ctx.ellipse(548, 135, 42, 28, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
}
