Integrated Navigation & Route Monitoring System

1. Brief Overview of the Solution
This project is a desktop-based navigation simulator implemented using HTML5 Canvas and JavaScript (OOPS design).
It simulates a vessel moving over a 2D chart-like view while following a planned route made up of waypoints.

The system allows an operator to:
- Create a route by adding waypoints on the chart
- Observe simulated vessel movement along the route
- Monitor navigation parameters such as position, heading, distance, and ETA
- Switch between North-Up and Heading-Up orientation modes
- Adjust vessel speed dynamically during simulation
- Zoom into and out of the navigation display
- Edit the route by removing waypoints during runtime

The application is designed with future extensibility in mind using a clean object-oriented architecture.

2. Technology Stack Used
HTML5
JavaScript (ES6)
HTML5 Canvas API
No backend or cloud services
Runs fully locally in a browser

3. Project Files
navigation_simulator.html – User interface and canvas layout
simulator.js – JavaScript logic for simulation and rendering

4. Steps to Set Up the Environment
No special setup is required.
Any modern web browser such as Chrome, Edge, or Firefox is sufficient.

5. Instructions to Run the Code
1. Download or unzip the project folder.
2. Ensure navigation_simulator.html and simulator.js are in the same directory.
3. Open navigation_simulator.html in a web browser.
4. The navigation simulator will start automatically.

6. Instructions to Test the Application
Left-click on the canvas to add waypoints.
The vessel will start moving toward the first waypoint.
Use the speed slider to adjust vessel speed during simulation.
Click the Toggle Orientation button to switch orientation modes.
Use the mouse wheel over the canvas to zoom in and out.
Right-click near a waypoint to remove it.
Observe navigation details in the information panel.

7. Assumptions
The vessel moves at a constant simulated speed.
The navigation space is a 2D plane without real-world coordinates.
Waypoints are considered reached within a small distance threshold.
Heading-Up mode rotates only the vessel symbol.

8. Limitations
No real-world map or geographic data is used.
Panning support is not implemented.
Waypoint dragging is not supported.
Environmental factors are not simulated.

9. Dependencies
No external libraries or frameworks are used.
Only standard browser APIs are required.

