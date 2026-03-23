/*class DisperseSystem {
  constructor() {
    this.isActive = false;
    this.dispersedCircles = [];
    this.escapeSystem = null; // Reference to escape system for avoidance
    this.avoidanceRadius = 40;
    this.avoidanceStrength = 0.15;
    this.isDragging = false;
    this.dragStarted = false;
  }
  
  // Set reference to escape system for avoidance behavior
  setEscapeSystem(escapeSystem) {
    this.escapeSystem = escapeSystem;
  }
  
  // Trigger dispersion on mouse drag
  startDrag() {
    this.isDragging = true;
    if (!this.dragStarted && !this.isActive) {
      this.dragStarted = true;
      this.initiateDispersion();
    }
  }
  
  // Stop drag
  stopDrag() {
    this.isDragging = false;
  }
  
  // Trigger dispersion process
  initiateDispersion() {
    if (this.isActive) return; // Already dispersed
    
    this.isActive = true;
    this.dispersedCircles = [];
    
    // Create dispersed circles based on the original rotating circles
    let maxDistance = 84.5;
    let ringCount = 3;
    
    for (let ring = 1; ring <= ringCount; ring++) {
      let ringRadius = ring * 22;
      let circleRadius = 13 - (ring - 0.2) * 2;
      let circlesInRing = 9;
      
      if (ringRadius + circleRadius/2 <= maxDistance) {
        for (let i = 0; i < circlesInRing; i++) {
          let baseAngle = (TWO_PI / circlesInRing) * i;
          
          // Original position
          let startX = 250 + cos(baseAngle) * ringRadius;
          let startY = 250 + sin(baseAngle) * ringRadius;
          
          // Random target position within canvas bounds
          let targetX = random(circleRadius, width - circleRadius);
          let targetY = random(circleRadius, height - circleRadius);
          
          // Random velocity for continuous movement
          let vx = random(-3, 3);
          let vy = random(-3, 3);
          
          this.dispersedCircles.push({
            x: startX,
            y: startY,
            targetX: targetX,
            targetY: targetY,
            vx: vx,
            vy: vy,
            radius: circleRadius,
            dispersing: true,
            disperseProgress: 0,
            ring: ring // Keep track of original ring
          });
        }
      }
    }
  }
  
  // Update all dispersed circles
  update() {
    if (!this.isActive) return;
    
    for (let dispersedCircle of this.dispersedCircles) {
      if (dispersedCircle.dispersing) {
        this.updateDisperseMovement(dispersedCircle);
      } else {
        this.updateFreeMovement(dispersedCircle);
      }
    }
  }
  
  // Handle movement during dispersion phase
  updateDisperseMovement(dispersedCircle) {
    dispersedCircle.disperseProgress += 0.015; // Dispersion speed
    
    if (dispersedCircle.disperseProgress >= 1.0) {
      // Dispersion complete, switch to free movement
      dispersedCircle.dispersing = false;
      dispersedCircle.x = dispersedCircle.targetX;
      dispersedCircle.y = dispersedCircle.targetY;
      dispersedCircle.disperseProgress = 1.0;
    } else {
      // Lerp towards target position
      dispersedCircle.x = lerp(dispersedCircle.x, dispersedCircle.targetX, dispersedCircle.disperseProgress);
      dispersedCircle.y = lerp(dispersedCircle.y, dispersedCircle.targetY, dispersedCircle.disperseProgress);
    }
  }
  
  // Handle free movement after dispersion
  updateFreeMovement(dispersedCircle) {
    // Apply avoidance from both escape system and inner circle area
    let avoidance = { x: 0, y: 0 };
    
    // Avoidance from escaped circle
    if (this.escapeSystem && this.escapeSystem.isActive()) {
      let escapeAvoidance = this.getAvoidanceOffset(dispersedCircle.x, dispersedCircle.y);
      avoidance.x += escapeAvoidance.x;
      avoidance.y += escapeAvoidance.y;
    }
    
    // Avoidance from inner circle area (white circle area)
    let innerAvoidance = this.getInnerCircleAvoidance(dispersedCircle.x, dispersedCircle.y);
    avoidance.x += innerAvoidance.x;
    avoidance.y += innerAvoidance.y;
    
    // Update position with velocity and avoidance
    dispersedCircle.x += dispersedCircle.vx + avoidance.x;
    dispersedCircle.y += dispersedCircle.vy + avoidance.y;
    
    // Bounce off canvas boundaries
    this.handleCanvasBounds(dispersedCircle);
    
    // Add some randomness to movement
    if (random() < 0.02) { // 2% chance per frame
      dispersedCircle.vx += random(-0.5, 0.5);
      dispersedCircle.vy += random(-0.5, 0.5);
      
      // Limit speed
      let maxSpeed = 4;
      dispersedCircle.vx = constrain(dispersedCircle.vx, -maxSpeed, maxSpeed);
      dispersedCircle.vy = constrain(dispersedCircle.vy, -maxSpeed, maxSpeed);
    }
  }
  
  // Handle bouncing off canvas boundaries
  handleCanvasBounds(dispersedCircle) {
    if (dispersedCircle.x - dispersedCircle.radius < 0) {
      dispersedCircle.x = dispersedCircle.radius;
      dispersedCircle.vx = abs(dispersedCircle.vx);
    }
    if (dispersedCircle.x + dispersedCircle.radius > width) {
      dispersedCircle.x = width - dispersedCircle.radius;
      dispersedCircle.vx = -abs(dispersedCircle.vx);
    }
    if (dispersedCircle.y - dispersedCircle.radius < 0) {
      dispersedCircle.y = dispersedCircle.radius;
      dispersedCircle.vy = abs(dispersedCircle.vy);
    }
    if (dispersedCircle.y + dispersedCircle.radius > height) {
      dispersedCircle.y = height - dispersedCircle.radius;
      dispersedCircle.vy = -abs(dispersedCircle.vy);
    }
  }
  
  // Calculate avoidance offset from escaped circle
  getAvoidanceOffset(circleX, circleY) {
    if (!this.escapeSystem || !this.escapeSystem.escapedCircle) return { x: 0, y: 0 };
    
    let escapeX = this.escapeSystem.escapedCircle.x;
    let escapeY = this.escapeSystem.escapedCircle.y;
    let distance = dist(circleX, circleY, escapeX, escapeY);
    
    if (distance < this.avoidanceRadius && distance > 0) {
      let avoidX = (circleX - escapeX) / distance;
      let avoidY = (circleY - escapeY) / distance;
      
      let strength = (this.avoidanceRadius - distance) / this.avoidanceRadius;
      strength *= this.avoidanceStrength * 20;
      
      return {
        x: avoidX * strength,
        y: avoidY * strength
      };
    }
    
    return { x: 0, y: 0 };
  }
  
  // Calculate avoidance from inner circle area (white circle)
  getInnerCircleAvoidance(circleX, circleY) {
    let centerX = 250;
    let centerY = 250;
    let innerRadius = 84.5; // Same as the rotating circles boundary
    let distance = dist(circleX, circleY, centerX, centerY);
    
    // Only avoid if getting too close to inner area
    if (distance < innerRadius + 30 && distance > 0) {
      let avoidX = (circleX - centerX) / distance;
      let avoidY = (circleY - centerY) / distance;
      
      let strength = (innerRadius + 30 - distance) / 30;
      strength *= 0.3; // Moderate avoidance strength
      
      return {
        x: avoidX * strength,
        y: avoidY * strength
      };
    }
    
    return { x: 0, y: 0 };
  }
  
  // Draw all dispersed circles
  draw() {
    if (!this.isActive) return;
    
    fill(0);
    noStroke();
    
    for (let dispersedCircle of this.dispersedCircles) {
      // Fade in effect during dispersion
      if (dispersedCircle.dispersing) {
        let alpha = map(dispersedCircle.disperseProgress, 0, 1, 100, 255);
        fill(0, alpha);
      } else {
        fill(0);
      }
      
      circle(dispersedCircle.x, dispersedCircle.y, dispersedCircle.radius * 2);
    }
  }
  
  // Check if dispersion is active
  isDispersed() {
    return this.isActive;
  }
  
  // Reset the dispersion system
  reset() {
    this.isActive = false;
    this.dispersedCircles = [];
    this.isDragging = false;
    this.dragStarted = false;
  }
  
  // Get positions of dispersed circles (for other systems to reference)
  getCirclePositions() {
    return this.dispersedCircles.map(dispersedCircle => ({
      x: dispersedCircle.x,
      y: dispersedCircle.y,
      radius: dispersedCircle.radius
    }));
  }
}*/