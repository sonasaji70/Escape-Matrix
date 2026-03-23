let disperseMode = false;
let mergeMode = false;
let mergePositions = {}; // store animated positions
let bounceFrame = {}; // store bounce counters per circle
let mergedCircle = null; // store the single merged circle

//console.log("✅ interaction.js loaded");

function mouseDragged() {
  if (mouseButton === LEFT) {
    disperseMode = true;
    mergeMode = false;
    bounceFrame = {};
   // console.log("🖱️ Disperse mode ON");
  }
}

function doubleClicked() {
  mergeMode = true;
  disperseMode = false;
  bounceFrame = {};
  // Initialize merged circle at center
  mergedCircle = {
    x: 250,
    y: 250,
    radius: 80,
    vx: random(-3, 3),
    vy: random(-3, 3),
    speed: 2
  };
  // Ensure it's not stationary
  if (abs(mergedCircle.vx) < 1) mergedCircle.vx = random() > 0.5 ? 2 : -2;
  if (abs(mergedCircle.vy) < 1) mergedCircle.vy = random() > 0.5 ? 2 : -2;
  //console.log("🖱️ Merge mode ON - Single circle created");
}

function mouseReleased() {
  disperseMode = false;
  mergeMode = false;
  bounceFrame = {};
  mergedCircle = null; // Reset merged circle
 // console.log("🎯 Back to normal mode");
}

function applyOuterCircleInteractions(baseX, baseY, circleRadius, escapeSystem, circleKey, centerX, centerY) {
  let finalX = baseX;
  let finalY = baseY;

  // Fallback to center of canvas if no centerX/centerY given
  const targetX = centerX || width / 2;
  const targetY = centerY || height / 2;

  // Avoidance only if escapeSystem exists and is active
  let avoidance = { x: 0, y: 0 };
  if (escapeSystem && escapeSystem.isActive()) {
    avoidance = escapeSystem.getAvoidanceOffset(baseX, baseY);
  }

  if (disperseMode) {
    let dx = baseX - targetX;
    let dy = baseY - targetY;
    finalX += dx * 1.5 + avoidance.x * 2;
    finalY += dy * 1.5 + avoidance.y * 2;
    mergePositions[circleKey] = { x: finalX, y: finalY };
    bounceFrame[circleKey] = 0;
  } 
  else if (mergeMode) {
    if (!mergePositions[circleKey]) {
      mergePositions[circleKey] = { x: baseX, y: baseY };
      bounceFrame[circleKey] = 0;
    }

    let pos = mergePositions[circleKey];
    let dx = targetX - pos.x;
    let dy = targetY - pos.y;
    let distToCenter = dist(pos.x, pos.y, targetX, targetY);

    if (distToCenter > 5) {
      // Slow movement toward center (3% of distance per frame)
      pos.x += dx * 0.03;
      pos.y += dy * 0.03;
    } else {
      // Bounce outward smoothly
      if (bounceFrame[circleKey] < 20) {
        let bounceDist = Math.sin((bounceFrame[circleKey] / 20) * Math.PI) * 10;
        let angle = Math.atan2(pos.y - targetY, pos.x - targetX);
        pos.x = targetX + Math.cos(angle) * bounceDist;
        pos.y = targetY + Math.sin(angle) * bounceDist;
        bounceFrame[circleKey]++;
      } else {
        // After bounce animation, resume normal rotation from original position
        pos.x = baseX + avoidance.x;
        pos.y = baseY + avoidance.y;
      }
    }

    finalX = pos.x;
    finalY = pos.y;
  } 
  else {
    finalX += avoidance.x;
    finalY += avoidance.y;
    mergePositions[circleKey] = { x: finalX, y: finalY };
    bounceFrame[circleKey] = 0;
  }

  // Prevent overlap with escaped circle
  if (escapeSystem && escapeSystem.escapedCircle) {
    let esc = escapeSystem.escapedCircle;
    let minDist = esc.radius + circleRadius + 5;
    let d = dist(finalX, finalY, esc.x, esc.y);
    if (d < minDist && d > 0) {
      let pushX = (finalX - esc.x) / d * (minDist - d);
      let pushY = (finalY - esc.y) / d * (minDist - d);
      finalX += pushX;
      finalY += pushY;
    }
  }

  // Keep black circles within 400x400 frame boundaries (except in merge mode)
  if (!mergeMode) {
    let margin = circleRadius / 2;
    finalX = constrain(finalX, margin, 400 - margin);
    finalY = constrain(finalY, margin, 400 - margin);
  }

  return { x: finalX, y: finalY };
}

setTimeout(() => {
  if (typeof CircleRotator !== "undefined") {
    //console.log("🔄 Patching CircleRotator.drawRotatingCircles");

    CircleRotator.prototype.drawRotatingCircles = function() {
      fill(255);
      noStroke();

      // Draw central circle — this can move if escapeSystem changes center
      let centerX = this.centerX || 250;
      let centerY = this.centerY || 250;
      if (!this.escapeSystem || !this.escapeSystem.isActive()) {
        circle(centerX, centerY, 20);
      }

      fill(0);
      
      // If in merge mode, draw only the single merged circle
      if (mergeMode && mergedCircle) {
        // Apply avoidance force
        let avoidance = { x: 0, y: 0 };
        if (this.escapeSystem && this.escapeSystem.isActive()) {
          avoidance = this.escapeSystem.getAvoidanceOffset(mergedCircle.x, mergedCircle.y);
        }
        
        // Update position with base movement + avoidance
        mergedCircle.x += mergedCircle.vx + avoidance.x * 0.3;
        mergedCircle.y += mergedCircle.vy + avoidance.y * 0.3;
        
        // Bounce off walls (with proper radius consideration)
        
        let margin = mergedCircle.radius ;
        if (mergedCircle.x <= margin) {
          
          mergedCircle.x = margin;
          mergedCircle.vx = abs(mergedCircle.vx);
        }
        if (mergedCircle.x >= 350 - margin) {
          mergedCircle.x = 350 - margin;
          mergedCircle.vx = -abs(mergedCircle.vx);
        }
        if (mergedCircle.y <= margin) {
          mergedCircle.y = margin;
          mergedCircle.vy = abs(mergedCircle.vy);
        }
        if (mergedCircle.y >= 350 - margin) {
          mergedCircle.y = 350 - margin;
          mergedCircle.vy = -abs(mergedCircle.vy);
        }
       // console.log(`MergedCircle pos: x=${mergedCircle.x}, y=${mergedCircle.y}`);
        
        // Additional avoidance from escaped circle if exists
        if (this.escapeSystem && this.escapeSystem.escapedCircle) {
          let esc = this.escapeSystem.escapedCircle;
          let minDist = esc.radius + mergedCircle.radius / 2 + 20;
          let d = dist(mergedCircle.x, mergedCircle.y, esc.x, esc.y);
          if (d < minDist && d > 0) {
            let pushX = (mergedCircle.x - esc.x) / d * (minDist - d) * 0.1;
            let pushY = (mergedCircle.y - esc.y) / d * (minDist - d) * 0.1;
            mergedCircle.x += pushX;
            mergedCircle.y += pushY;
          }
        }
        
        // Draw the single merged circle
        circle(mergedCircle.x, mergedCircle.y, mergedCircle.radius);
        return; // Don't draw individual circles
      }

      let maxDistance = 84.5;
      let ringCount = 3;

      for (let ring = 1; ring <= ringCount; ring++) {
        let ringRadius = ring * 22;
        // Keep original radius calculation
        let circleRadius = 13 - (ring - 0.2) * 2;
        let circlesInRing = 8;

        if (ringRadius + circleRadius / 2 <= maxDistance) {
          for (let i = 0; i < circlesInRing; i++) {
            let baseAngle = (TWO_PI / circlesInRing) * i;
            let rotatedAngle = baseAngle + this.ringRotations[ring];
            let baseX = centerX + cos(rotatedAngle) * ringRadius;
            let baseY = centerY + sin(rotatedAngle) * ringRadius;

            let circleKey = `${ring}-${i}`;
            let pos = applyOuterCircleInteractions(
              baseX, 
              baseY, 
              circleRadius, 
              this.escapeSystem, 
              circleKey,
              centerX,
              centerY
            );
            circle(pos.x, pos.y, circleRadius);
          }
        }
      }
    };
  } else {
    //console.warn("❌ CircleRotator not found — patch not applied");
  }
}, 500);