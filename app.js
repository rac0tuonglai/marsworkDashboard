//ros connection
const ros = new ROSLIB.Ros({
  url: "ws://localhost:9090"
});

ros.on("connection", () => {
  console.log("Connected to ROS");
});

ros.on("error", (error) => {
  console.log("ROS error:", error);
});

ros.on("close", () => {
  console.log("ROS connection closed");
});

//publish
const jointTopic = new ROSLIB.Topic({
  ros: ros,
  name: "/joint_commands",
  messageType: "std_msgs/String"
});

//sliders control
const sliders = [
  "j1",
  "j2",
  "j3",
  "j4",
  "j5",
  "j6",
  "gripper"
];

function publishJointStates() {

  const msg = {};

  sliders.forEach(id => {
    msg[id] = parseFloat(document.getElementById(id).value || 0);
  });

  jointTopic.publish(
    new ROSLIB.Message({
      data: JSON.stringify(msg)
    })
  );

  console.log(msg);
}

sliders.forEach(id => {

  document
    .getElementById(id)
    .addEventListener("input", publishJointStates);
});

//actions buttons
function applyPreset(name) {

  if (name === "home") {

    document.getElementById("j1").value = 0;
    document.getElementById("j2").value = 0;
    document.getElementById("j3").value = 0;
    document.getElementById("j4").value = 0;
    document.getElementById("j5").value = 0;
    document.getElementById("j6").value = 0;
    document.getElementById("gripper").value = 0;
  }

  if (name === "ready") {

    document.getElementById("j1").value = 0.5;
    document.getElementById("j2").value = -0.8;
    document.getElementById("j3").value = -2.3;
    document.getElementById("j4").value = 0;
    document.getElementById("j5").value = 0;
    document.getElementById("j6").value = 0;
    document.getElementById("gripper").value = 0.5;
  }

  if (name === "pick") {

    document.getElementById("j1").value = 1.0;
    document.getElementById("j2").value = -1.2;
    document.getElementById("j3").value = -1.8;
    document.getElementById("j4").value = 0.2;
    document.getElementById("j5").value = 0.5;
    document.getElementById("j6").value = 0.3;
    document.getElementById("gripper").value = 1.0;
  }

  if (name === "place") {

    document.getElementById("j1").value = -1.0;
    document.getElementById("j2").value = -0.7;
    document.getElementById("j3").value = -1.5;
    document.getElementById("j4").value = -0.2;
    document.getElementById("j5").value = 0.3;
    document.getElementById("j6").value = -0.4;
    document.getElementById("gripper").value = 0.2;
  }

  //update status
  document.getElementById("status").innerHTML =
    "Status: " + name;

  //send to ros
  publishJointStates();
  updateSliderLabels();

  console.log("Preset:", name);
}

//joysticks
function createJoystick(id) {

  return nipplejs.create({

    zone: document.getElementById(id),

    mode: "static",

    position: {
      left: "50%",
      top: "50%"
    },

    size: 140,

    color: "#58b8ff"
  });
}

const joy1 = createJoystick("joy1");
const joy2 = createJoystick("joy2");
const joy3 = createJoystick("joy3");

//joystick events
joy1.on("move", (evt, data) => {

  if (!data) return;

  console.log("Joystick1:", data.vector);
});

joy2.on("move", (evt, data) => {

  if (!data) return;

  console.log("Joystick2:", data.vector);
});

joy3.on("move", (evt, data) => {

  if (!data) return;

  console.log("Joystick3:", data.vector);
});

//sliders values
function updateSliderLabels() {

  sliders.forEach(id => {

    const slider =
      document.getElementById(id);

    const label =
      document.getElementById(id + "_val");

    label.innerHTML =
      parseFloat(slider.value).toFixed(2);
  });
}

sliders.forEach(id => {

  document
    .getElementById(id)
    .addEventListener("input", updateSliderLabels);
});

updateSliderLabels();

//rviz viewer
const viewer = new ROS3D.Viewer({
  divID: "viewer",
  width: 700,
  height: 500,
  antialias: true,
  background: "#111111"
});

viewer.addObject(new ROS3D.Grid());

const tfClient = new ROSLIB.TFClient({
  ros: ros,
  fixedFrame: "panda_link0",
  angularThres: 0.01,
  transThres: 0.01,
  rate: 10
});

fetch("robots/panda.urdf")
  .then(res => res.text())
  .then(xmlString => {

    const urdfModel = new ROSLIB.UrdfModel({
      string: xmlString
    });

    const robot = new ROS3D.Urdf({
      urdfModel: urdfModel,
      path: "robots/",
      tfClient: tfClient,
      rootObject: viewer.scene,
      loader: ROS3D.STL_LOADER
    });

    viewer.scene.add(robot);
    console.log(robot);

    console.log("children:", viewer.scene.children);

    window.robot = robot;
    window.viewer = viewer;

    console.log("Robot loaded");
  });
