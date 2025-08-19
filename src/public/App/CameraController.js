import * as THREE from "/modules/three.module.js";

export class CameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.offset = new THREE.Vector3(0, 11, 15); // Adjust this to control the distance and height of the camera relative to the character
    this.previousPosition = new THREE.Vector3();
    this.forward = new THREE.Vector3();
    this.smoothSpeed = 0.05; // Adjust this value to control the smoothness of the camera motion
    this.movementThreshold = .05
    
  }

  update(targetPosition, targetVelocity) {
    // Calculate velocity magnitude
    const velocityMagnitude = targetVelocity.length();
  
    // Check if the character is moving slowly or stationary
    if (velocityMagnitude < this.movementThreshold) {
      return;
    } else {
      if (!this.previousPosition.equals(targetPosition)) {
        this.forward
          .subVectors(targetPosition, this.previousPosition)
          .normalize();
        this.previousPosition.copy(targetPosition);
      }
      // Adjust the forward vector to point the camera to the desired offset behind the target
      const backward = new THREE.Vector3(-this.forward.x, 0, -this.forward.z)
        .normalize()
        .multiplyScalar(this.offset.z);
      const upward = new THREE.Vector3(0, this.offset.y, 0); // Upward offset
  
      // Calculate the desired camera position
      const desiredPosition = new THREE.Vector3()
        .addVectors(targetPosition, backward)
        .add(upward);
  
      // Linearly interpolate the camera's position
      this.camera.position.lerp(desiredPosition, this.smoothSpeed);
  
      // For smooth rotation, spherically interpolate the camera's quaternion towards the target's look direction
      const targetQuaternion = new THREE.Quaternion().setFromUnitVectors(
        this.camera.up,
        new THREE.Vector3()
          .subVectors(targetPosition, this.camera.position)
          .normalize()
      );
      this.camera.quaternion.slerp(targetQuaternion, this.smoothSpeed);
  
      // Update the controls target smoothly
      this.controls.target.lerp(targetPosition, this.smoothSpeed);
  
      // Ensure the camera always looks at the target
      this.camera.lookAt(this.controls.target);
    }

    
  }
}
