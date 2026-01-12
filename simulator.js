// for the vessel
class Vessel {
  constructor(x, y, speed) {
    this.x = x; // storing x coordinate
    this.y = y; // storing y coordinate
    this.speed = speed; // speed of the vessel
    this.heading = 0; // initializing direction of vessel movement in radian
  }

  moveToward(target) {
    // Calculating distance to target
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy); //calculate distance

    // Calculating straight-line distance using arctangent
    this.heading = Math.atan2(dy, dx);

    if (dist > 2) {
      // Move the vessel towards the direction of the heading
      this.x += Math.cos(this.heading) * this.speed;
      this.y += Math.sin(this.heading) * this.speed;
    }
    return dist; // returning distance for ETA and waypoint switching
  }
}

// Class for managing route points
class WaypointManager {
  constructor() {
    this.waypoints = []; //for storing way points
    this.activeIndex = 0; //index of curent way point
  }

  add(x, y) {
    // To add new way point
    this.waypoints.push({ x, y });
  }

  removeNear(x, y) {
    // remove waypoint(s) near mouse click (for editing route)
    // compute which indices are removed so we can adjust activeIndex
    const radius = 10;
    const removedBefore = this.waypoints.reduce((acc, wp, i) => {
      if (Math.hypot(wp.x - x, wp.y - y) <= radius && i < this.activeIndex)
        return acc + 1;
      return acc;
    }, 0);
    this.waypoints = this.waypoints.filter(
      (wp) => Math.hypot(wp.x - x, wp.y - y) > radius
    );
    // adjust activeIndex so we don't skip or go out of bounds
    this.activeIndex = Math.max(0, this.activeIndex - removedBefore);
    if (this.activeIndex >= this.waypoints.length)
      this.activeIndex = Math.max(0, this.waypoints.length - 1);
  }

  get active() {
    //getter method
    return this.waypoints[this.activeIndex]; //to access current active waypoint
  }

  advance() {
    //To advance to next waypoint
    this.activeIndex++;
  }

  isFinished() {
    // To check if all waypoints are completed
    return this.activeIndex >= this.waypoints.length;
  }
}

// To control infoPanel
class InfoPanel {
  update(vessel, dist) {
    //update position of the vessel
    document.getElementById("pos").innerText = `Position: (${vessel.x.toFixed(
      1
    )}, ${vessel.y.toFixed(1)})`;

    //update heading by converting to degree
    document.getElementById("hdg").innerText = `Heading: ${(
      (vessel.heading * 180) /
      Math.PI
    ).toFixed(1)}°`;

    //update distance to waypoint
    document.getElementById(
      "dist"
    ).innerText = `Distance to waypoint: ${dist.toFixed(1)}`;

    //update ETA
    document.getElementById("eta").innerText = `ETA: ${
      vessel.speed > 0 ? (dist / vessel.speed).toFixed(1) : "-"
    }`;

    //update speed
    document.getElementById("spd").innerText = `Speed: ${vessel.speed.toFixed(
      2
    )}`;
  }
}

// Class to draw in the canvas
class Renderer {
  constructor(canvas, vessel, wpManager) {
    this.ctx = canvas.getContext("2d"); // 2d drawing context
    this.canvas = canvas; // canvas reference
    this.vessel = vessel; // vessel reference
    this.wpManager = wpManager; // waypoint manager reference

    this.headingUp = false; // orientation mode
    this.scale = 1; // zoom level
  }

  //orientation mode
  toggleOrientation() {
    this.headingUp = !this.headingUp;
  }

  //drawing function
  draw() {
    const ctx = this.ctx; //main draw context
    ctx.setTransform(1, 0, 0, 1, 0, 0); //reset transformations
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); //clear the canvas

    ctx.save(); //save state

    // apply zoom
    ctx.scale(this.scale, this.scale);

    // draw route
    ctx.strokeStyle = "blue"; //route color
    ctx.beginPath(); //begin path

    //loop through waypoints
    this.wpManager.waypoints.forEach((wp, i) => {
      if (i === 0) ctx.moveTo(wp.x, wp.y);
      else ctx.lineTo(wp.x, wp.y);
    });
    ctx.stroke(); //render the route

    // draw active route leg
    if (this.wpManager.activeIndex > 0) {
      const prev = this.wpManager.waypoints[this.wpManager.activeIndex - 1];
      const curr = this.wpManager.active;
      if (curr) {
        ctx.strokeStyle = "red";
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
    }

    //draw way point
    this.wpManager.waypoints.forEach((wp, i) => {
      ctx.fillStyle = i === this.wpManager.activeIndex ? "red" : "black";
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 5, 0, Math.PI * 2); //draw waypoint circle
      ctx.fill();
    });

    // draw vessel
    ctx.translate(this.vessel.x, this.vessel.y); //move origin to vessel
    ctx.rotate(this.headingUp ? 0 : this.vessel.heading); //heading mode
    ctx.fillStyle = "green";
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-10, -7);
    ctx.lineTo(-10, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore(); //restore original canvas state
  }
}

//controller class
class NavigationSystem {
  constructor(canvas) {
    //initializing the system
    const speedInput = document.getElementById("speed");
    const cspeed = speedInput.valueAsNumber;

    this.vessel = new Vessel(100, 100, cspeed);
    this.targetSpeed = cspeed; // desired speed from slider
    this.smoothingFactor = 0.08; // smoothing factor

    this.wpManager = new WaypointManager();
    this.panel = new InfoPanel();
    this.renderer = new Renderer(canvas, this.vessel, this.wpManager);

    // live speed updates
    const speedVal = document.getElementById("speedVal");
    speedVal.innerText = this.targetSpeed.toFixed(2);

    speedInput.addEventListener("input", (e) => {
      this.targetSpeed = e.target.valueAsNumber;
      speedVal.innerText = this.targetSpeed.toFixed(2);
    });

    canvas.addEventListener("click", (e) => this.addWaypoint(e)); //add waypoint
    canvas.addEventListener("contextmenu", (e) => this.removeWaypoint(e)); //remove waypoint
    canvas.addEventListener("wheel", (e) => this.zoom(e)); //zoom support

    this.loop(); //start animation
  }

  addWaypoint(e) {
    const rect = canvas.getBoundingClientRect(); // canvas screen position
    // account for renderer zoom scale so clicks map to drawn coordinates
    const x = (e.clientX - rect.left) / this.renderer.scale;
    const y = (e.clientY - rect.top) / this.renderer.scale;
    this.wpManager.add(x, y);
  }

  removeWaypoint(e) {
    e.preventDefault(); //disable context menu
    const rect = canvas.getBoundingClientRect();
    // account for renderer zoom scale so removal matches drawn positions
    const x = (e.clientX - rect.left) / this.renderer.scale;
    const y = (e.clientY - rect.top) / this.renderer.scale;
    this.wpManager.removeNear(x, y);
  }

  zoom(e) {
    e.preventDefault();
    this.renderer.scale += e.deltaY < 0 ? 0.1 : -0.1;
    this.renderer.scale = Math.max(0.5, Math.min(2.5, this.renderer.scale));
  }

  toggleOrientation() {
    this.renderer.toggleOrientation();
  }

  update() {
    if (this.wpManager.isFinished()) return; // stop when route completed

    // smooth speed transition
    this.vessel.speed +=
      (this.targetSpeed - this.vessel.speed) * this.smoothingFactor;

    const dist = this.vessel.moveToward(this.wpManager.active);
    if (dist < 2) this.wpManager.advance(); // switch waypoint

    this.panel.update(this.vessel, dist);
  }

  loop() {
    //animation loop
    this.update();
    this.renderer.draw();
    requestAnimationFrame(() => this.loop());
  }
}

//Initialization
const canvas = document.getElementById("chart");
const navSystem = new NavigationSystem(canvas);
