class CircleRotator {
  constructor() {
    this.rotationSpeed = 0.009; // Base rotation speed
    this.ringRotations = [0, 0, 0, 0]; // Track rotation angle for each ring (central + 3 rings)
    this.escapeSystem = null; // Will be set from sketch.js
  }
  
  // Set reference to escape system
  setEscapeSystem(escapeSystem) {
    this.escapeSystem = escapeSystem;
  }
  
  // Update rotation angles
  update() {
    // Different rotation speeds for each ring
    this.ringRotations[1] += this.rotationSpeed * 1.0; // Ring 1 - normal speed
    this.ringRotations[2] += this.rotationSpeed * 0.7; // Ring 2 - slower
    this.ringRotations[3] += this.rotationSpeed * 0.4; // Ring 3 - slowest
  }
  
  // Draw circles with rotation applied
  drawRotatingCircles() {
    fill(255);
    noStroke();
    
    // Only draw central circle if escape hasn't been activated
    if (!this.escapeSystem || !this.escapeSystem.isActive()) {
      circle(250, 250, 20);
    }
    
    fill(0, 0, 0);
    let maxDistance = 84.5; 
    let ringCount = 3; 
    
    for (let ring = 1; ring <= ringCount; ring++) {
      let ringRadius = ring * 22; // Distance from center for this ring
      let circleRadius = 13 - (ring - 0.2) * 2; // Size of circles: matches your original
      let circlesInRing = 8; 
      
      // Only draw ring if it fits within the boundary
      if (ringRadius + circleRadius/2 <= maxDistance) {
        for (let i = 0; i < circlesInRing; i++) {
          // Calculate angle for each circle with rotation applied
          let baseAngle = (TWO_PI / circlesInRing) * i;
          let rotatedAngle = baseAngle + this.ringRotations[ring]; // Add rotation
          
          // Calculate base position using polar coordinates with rotation
          let baseX = 250 + cos(rotatedAngle) * ringRadius;
          let baseY = 250 + sin(rotatedAngle) * ringRadius;
          
          // Apply avoidance offset if escape system is active
          let finalX = baseX;
          let finalY = baseY;
          
          if (this.escapeSystem && this.escapeSystem.isActive()) {
            let avoidance = this.escapeSystem.getAvoidanceOffset(baseX, baseY);
            finalX += avoidance.x;
            finalY += avoidance.y;
            
            // Keep circles within reasonable bounds
            finalX = constrain(finalX, circleRadius, width - circleRadius);
            finalY = constrain(finalY, circleRadius, height - circleRadius);
          }
          
          circle(finalX, finalY, circleRadius);
        }
      }
    }
  }
  
  // Reset rotations (optional, for mouse clicks or other events)
  reset() {
    this.ringRotations = [0, 0, 0, 0];
  }
  
  // Change rotation speed (optional)
  setSpeed(speed) {
    this.rotationSpeed = speed;
  }
}