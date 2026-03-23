let colorPalette = 0;
let rotator;
let escapeSystem;

function setup() {
  createCanvas(500, 500);
  rotator = new CircleRotator(); 
  escapeSystem = new EscapeSystem();
  
  // Connect the systems
  rotator.setEscapeSystem(escapeSystem);
}

function draw() {
  background(0);
  rectMode(CENTER);
  
  // Loop to create rectangles from 450x450 down to 150x150
  for (let size = 450; size >= 150; size -= 50) {
    // Calculate how far we are through the sequence (0 to 1)
    let rectangleformation = (450 - size) / (450 - 150);
    let colorgradient = (sin(millis() * 0.001 ) + 1) / 2;
    rectangleformation = (rectangleformation + colorgradient) % 1;
    let lightColor, darkColor;
    if (colorPalette % 5 == 0) {
      // Blue family
      lightColor = color("#B8B8FF");
      darkColor = color("#0000A3");
    } else if (colorPalette % 5 == 1) {
      // Black family
      lightColor = color("#C2C2C2");
      darkColor = color("#181818");
    } else if (colorPalette % 5 == 2) {
      // Green family
      lightColor = color("#8AFF8A");
      darkColor = color("#004700");
    } else if (colorPalette % 5 == 3) {
      // Purple family
      lightColor = color("#FF8AFF");
      darkColor = color("#470047");
    } else {
      // Yellow family
      lightColor = color("#FFFF8A");
      darkColor = color("#757500");
    }
    let currentColor = lerpColor(lightColor, darkColor, rectangleformation);
    fill(currentColor);
    rect(250, 250, size, size);
    strokeWeight(0);
  }
  
  // Update and draw rotating circles
  rotator.update();
  rotator.drawRotatingCircles();
  
  // Update and draw escape system
  escapeSystem.update();
  escapeSystem.draw();
}

function mouseClicked() {
  colorPalette++; 
  // Escape is now automatic - no manual trigger needed
}

// Optional: Add key to reset the system
function keyPressed() {
  if (key === 'r' || key === 'R') {
    escapeSystem.reset();
  }
}