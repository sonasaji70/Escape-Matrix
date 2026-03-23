class EscapeSystem {
  constructor() {
    this.escapedCircle = null;
    this.hasEscaped = false;
    this.escapeStartTime = null;
    this.escapeDelay = 2000; // Wait 3 seconds before starting escape
    this.escapeDuration = 3000; // Take 4 seconds to fully escape
    this.rectangleBounds = []; // Store rectangle boundaries
    this.avoidanceCircles = []; // Positions of circles that should avoid the escaped circle
    this.avoidanceRadius = 2440; // How far circles move away
    this.avoidanceStrength = 0.2; // Speed of avoidance movement
    this.innerBoundary = 84.5; // Radius of inner circle area
    this.isEscaping = false; // Track if currently in escape process
    
    // Initialize rectangle bounds (from 450 down to 150, step 50)
    for (let size = 450; size >= 150; size -= 50) {
      this.rectangleBounds.push({
        size: size,
        left: 250 - size/2,
        right: 250 + size/2,
        top: 250 - size/2,
        bottom: 250 + size/2
      });
    }
    
    // Start the timer when created
    this.escapeStartTime = millis();
  }
  
  // Automatic escape initiation
  checkForEscape() {
    let currentTime = millis();
    
    // Start escape process after delay
    if (!this.isEscaping && !this.hasEscaped && 
        currentTime - this.escapeStartTime > this.escapeDelay) {
      this.isEscaping = true;
      this.escapedCircle = {
        x: 250,
        y: 250,
        vx: 0, // Start with no velocity
        vy: 0,
        radius: 10,
        currentFrame: 0, // Start in innermost frame
        hasLeftCenter: false,
        escapeProgress: 0, // Track escape progress (0 to 1)
        escapeStartTime: currentTime
      };
    }
    
    // Handle gradual escape
    if (this.isEscaping && !this.hasEscaped) {
      let escapeElapsed = currentTime - this.escapedCircle.escapeStartTime;
      this.escapedCircle.escapeProgress = escapeElapsed / this.escapeDuration;
      
      if (this.escapedCircle.escapeProgress >= 1.0) {
        this.escapedCircle.escapeProgress = 1.0;
        this.hasEscaped = true;
        this.isEscaping = false;
        // Give it fast initial velocity once escape is complete
        this.escapedCircle.vx = random(-4, 4);
        this.escapedCircle.vy = random(-4, 4);
      }
    }
  }
  
  // Update the escaped circle physics
  update() {
    // Check for automatic escape
    this.checkForEscape();
    
    if (!this.escapedCircle) return;
    
    // Handle gradual escape movement
    if (this.isEscaping) {
      this.handleGradualEscape();
    } else if (this.hasEscaped) {
      // Normal physics after escape is complete
      this.updateNormalMovement();
    }
  }
  
  // Handle the slow, gradual escape process
  handleGradualEscape() {
    let circle = this.escapedCircle;
    let progress = circle.escapeProgress;
    
    // Slowly move towards the edge of the inner boundary
    let targetDistance = this.innerBoundary + 20; // Just outside the boundary
    let currentDistance = dist(circle.x, circle.y, 250, 250);
    
    // Choose a random direction if we haven't started moving
    if (progress < 0.1 && (circle.vx === 0 && circle.vy === 0)) {
      let angle = random(TWO_PI);
      circle.targetX = 250 + cos(angle) * targetDistance;
      circle.targetY = 250 + sin(angle) * targetDistance;
    }
    
    // Move slowly towards target
    if (circle.targetX !== undefined && circle.targetY !== undefined) {
      let moveSpeed = 0.5; // Very slow movement
      circle.x = lerp(circle.x, circle.targetX, moveSpeed * progress);
      circle.y = lerp(circle.y, circle.targetY, moveSpeed * progress);
      
      // Mark as having left center when we cross the boundary
      if (dist(circle.x, circle.y, 250, 250) > this.innerBoundary) {
        circle.hasLeftCenter = true;
      }
    }
  }
  
  // Normal movement after escape is complete
  updateNormalMovement() {
    let circle = this.escapedCircle;
    
    // Fast movement speed after escape
    circle.x += circle.vx;
    circle.y += circle.vy;
    
    // Handle bouncing between rectangle frames
    this.handleRectangleBouncing();
    
    // Keep within canvas bounds
    this.handleCanvasBounds();
  }
  
  // Handle bouncing between different rectangle frames
  handleRectangleBouncing() {
    let circle = this.escapedCircle;
    
    // Strong barrier to prevent return to inner area
    let distFromCenter = dist(circle.x, circle.y, 250, 250);
    if (distFromCenter < this.innerBoundary + 10 && circle.hasLeftCenter) {
      // Strong push away from center
      let angle = atan2(circle.y - 250, circle.x - 250);
      circle.x = 250 + cos(angle) * (this.innerBoundary + 15);
      circle.y = 250 + sin(angle) * (this.innerBoundary + 15);
      
      // Fast bounce away from center
      let bounceSpeed = 4;
      circle.vx = cos(angle) * bounceSpeed;
      circle.vy = sin(angle) * bounceSpeed;
      return;
    }
    
    let currentBounds = this.rectangleBounds[circle.currentFrame];
    
    // Check collision with current frame boundaries
    let hitBoundary = false;
    
    // Left boundary
    if (circle.x - circle.radius <= currentBounds.left) {
      circle.x = currentBounds.left + circle.radius;
      circle.vx = abs(circle.vx) * 1.1; // Fast bounce right with slight acceleration
      hitBoundary = true;
    }
    // Right boundary
    if (circle.x + circle.radius >= currentBounds.right) {
      circle.x = currentBounds.right - circle.radius;
      circle.vx = -abs(circle.vx) * 1.1; // Fast bounce left with slight acceleration
      hitBoundary = true;
    }
    // Top boundary
    if (circle.y - circle.radius <= currentBounds.top) {
      circle.y = currentBounds.top + circle.radius;
      circle.vy = abs(circle.vy) * 1.1; // Fast bounce down with slight acceleration
      hitBoundary = true;
    }
    // Bottom boundary
    if (circle.y + circle.radius >= currentBounds.bottom) {
      circle.y = currentBounds.bottom - circle.radius;
      circle.vy = -abs(circle.vy) * 1.1; // Fast bounce up with slight acceleration
      hitBoundary = true;
    }
    
    // Higher chance to escape to next frame for more dynamic movement
    if (hitBoundary && random() < 0.4) { // 40% chance to escape to next frame
      this.moveToNextFrame();
    }
  }
  
  // Move escaped circle to next rectangle frame
  moveToNextFrame() {
    let circle = this.escapedCircle;
    
    // Never allow return to center (frame 0) once escaped
    let availableFrames = [];
    for (let i = 1; i < this.rectangleBounds.length; i++) {
      if (i !== circle.currentFrame) {
        availableFrames.push(i);
      }
    }
    
    // Pick a random available frame
    if (availableFrames.length > 0) {
      circle.currentFrame = random(availableFrames);
    }
    
    // Add randomness to velocity when changing frames (fast bouncing)
    circle.vx += random(-2, 2);
    circle.vy += random(-2, 2);
    
    // Higher speed limit for fast bouncing
    let maxSpeed = 6;
    circle.vx = constrain(circle.vx, -maxSpeed, maxSpeed);
    circle.vy = constrain(circle.vy, -maxSpeed, maxSpeed);
  }
  
  // Keep circle within canvas bounds
  handleCanvasBounds() {
    let circle = this.escapedCircle;
    
    // Fast bouncing off canvas edges
    if (circle.x - circle.radius < 0) {
      circle.x = circle.radius;
      circle.vx = abs(circle.vx) * 1.1; // Fast bounce with slight acceleration
    }
    if (circle.x + circle.radius > width) {
      circle.x = width - circle.radius;
      circle.vx = -abs(circle.vx) * 1.1; // Fast bounce with slight acceleration
    }
    if (circle.y - circle.radius < 0) {
      circle.y = circle.radius;
      circle.vy = abs(circle.vy) * 1.1; // Fast bounce with slight acceleration
    }
    if (circle.y + circle.radius > height) {
      circle.y = height - circle.radius;
      circle.vy = -abs(circle.vy) * 1.1; // Fast bounce with slight acceleration
    }
    
    // Maintain high speed limits
    let maxSpeed = 8;
    circle.vx = constrain(circle.vx, -maxSpeed, maxSpeed);
    circle.vy = constrain(circle.vy, -maxSpeed, maxSpeed);
  }
  
  // Calculate avoidance positions for the rotating circles
  getAvoidanceOffset(circleX, circleY) {
    if (!this.escapedCircle) return { x: 0, y: 0 };
    
    let escapeX = this.escapedCircle.x;
    let escapeY = this.escapedCircle.y;
    let distance = dist(circleX, circleY, escapeX, escapeY);
    
    // Only apply avoidance if within avoidance radius
    if (distance < this.avoidanceRadius && distance > 0) {
      // Calculate direction away from escaped circle
      let avoidX = (circleX - escapeX) / distance;
      let avoidY = (circleY - escapeY) / distance;
      
      // Stronger avoidance when closer
      let strength = (this.avoidanceRadius - distance) / this.avoidanceRadius;
      strength *= this.avoidanceStrength * 150; // Scale the effect
      
      return {
        x: avoidX * strength,
        y: avoidY * strength
      };
    }
    
    return { x: 0, y: 0 };
  }
  
  // Draw the escaped circle
  draw() {
    if (!this.escapedCircle) return;
    
    // Draw the escaped circle with different colors based on state
    if (this.isEscaping) {
      // Yellow during escape process
      let alpha = map(this.escapedCircle.escapeProgress, 0, 1, 50, 255);
      fill(255, 255, 100);
    } else {
      // Red after escape is complete
      fill(238, 75, 43);
    }
    
    noStroke();
    circle(this.escapedCircle.x, this.escapedCircle.y, this.escapedCircle.radius * 2);
    
    // Optional: Draw current frame indicator (only when fully escaped)
    if (this.hasEscaped) {
      fill(255, 30);
      noFill();
      stroke(255, 100, 100);
      strokeWeight(1);
      let currentBounds = this.rectangleBounds[this.escapedCircle.currentFrame];
      rect(250, 250, currentBounds.size, currentBounds.size);
      noStroke();
    }
  }
  
  // Check if the system has been activated
  isActive() {
    return this.isEscaping || this.hasEscaped;
  }
  
  // Reset the system
  reset() {
    this.escapedCircle = null;
    this.hasEscaped = false;
    this.avoidanceCircles = [];
  }
}