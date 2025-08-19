import * as THREE from "/modules/three.module.js";
import { BasicCharacterController } from "./CharacterController.js";
import { ModelLoader } from "./ModelLoader.js";
import { CameraController } from "./CameraController.js";
import { TerrainManager } from "./TerrainManager.js"; // Ensure the path matches where you have saved this class
import { InventoryManager } from "./InventoryManager.js"; // Import the InventoryManager
import { SeedPlantHighlighter } from "./SeedPlantHighlighter.js"; // Import the new module

class Game {
  constructor(scene, camera, controls) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.mouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.modelLoader = new ModelLoader(scene);
    this.intersected = null;
    
    // Setup terrain
    this.terrainManager = new TerrainManager(this.scene);
    
    // Setup inventory manager
    const inventoryRenderer = new THREE.WebGLRenderer({ alpha: true });
    this.inventoryManager = new InventoryManager(inventoryRenderer, new THREE.Scene(), this.camera);
    
    // Setup highlighter with reference to inventory manager
    this.highlighter = new SeedPlantHighlighter(this.camera, this.scene, this.inventoryManager);

    this.characterController = new BasicCharacterController({
      camera: this.camera,
      scene: this.scene,
      terrainManager: this.terrainManager,
    });
    // this.cameraController = new CameraController(this.camera, this.controls);

    window.addEventListener("mousemove", (event) => {
      this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener(
      "mousedown",
      this.highlighter.onMouseDown.bind(this.highlighter)
    );
    window.addEventListener(
      "mouseup",
      this.highlighter.onMouseUp.bind(this.highlighter)
    );
  }

  create() {}

  update(timeElapsedS) {
    if (!this.characterController?._target?.position) {
      return;
    }

    this.characterController.Update(timeElapsedS);
    // this.cameraController.update(
    //   this.characterController._target.position,
    //   this.characterController._velocity
    // );
    
    // Update inventory manager
    this.inventoryManager.update();
    this.inventoryManager.render();

    // Update highlighter with terrain mesh
    this.highlighter.update(this.terrainManager.terrainMesh);

    // Check seed growth
    this.highlighter.checkSeedsGrowth(performance.now());
  }
}

export { Game };
