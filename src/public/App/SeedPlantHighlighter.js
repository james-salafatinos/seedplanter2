import * as THREE from "/modules/three.module.js";
import { BasicSeed } from "./BasicSeed.js"; // Import the BasicSeed component

class SeedPlantHighlighter {
  constructor(camera, scene, inventoryManager) {
    this.camera = camera;
    this.scene = scene;
    this.inventoryManager = inventoryManager; // Reference to inventory manager
    this.mouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.intersectedId = null;
    this.plantedSeeds = new Map();
    this.hoveredId = null;
    this.plantingInProgress = false; // Flag to track if we're currently planting
    this.growingSeeds = new Map(); // Map to track seeds that are growing

    window.addEventListener("mousemove", this.onMouseMove.bind(this));
    window.addEventListener("mousedown", this.onMouseDown.bind(this));
    window.addEventListener("mouseup", this.onMouseUp.bind(this));
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onMouseDown(event) {
    // Only proceed if we're in planting mode and hovering over a valid terrain block
    if (event.button === 0 && 
        this.inventoryManager && 
        this.inventoryManager.isInPlantingMode() && 
        this.hoveredId !== null && 
        !this.plantedSeeds.has(this.hoveredId) &&
        !this.growingSeeds.has(this.hoveredId)) {
      this.intersectedId = this.hoveredId;
    }
  }

  onMouseUp(event) {
    // Only proceed if we're in planting mode and have a valid terrain block selected
    if (event.button === 0 && 
        this.intersectedId !== null && 
        this.inventoryManager && 
        this.inventoryManager.isInPlantingMode() && 
        !this.plantedSeeds.has(this.intersectedId) &&
        !this.growingSeeds.has(this.intersectedId)) {
      
      const instanceId = this.intersectedId;
      const seedType = this.inventoryManager.getSelectedSeedType();
      
      if (seedType === "basic_seed") {
        // Change color to indicate seed planted (darker shade)
        const color = new THREE.Color(0x004400); // Dark green for planted seed
        this.terrainMesh.instanceColor.setXYZ(instanceId, color.r, color.g, color.b);
        this.terrainMesh.instanceColor.needsUpdate = true;
        
        // Plant a seed and start the growth timer
        const seed = new BasicSeed(10, 0.8, "BasicPlant");
        seed.plant(performance.now());
        
        // Add to growing seeds map instead of planted seeds
        this.growingSeeds.set(instanceId, {
          seed: seed,
          plantTime: performance.now(),
          growthTime: 2000 // 2 seconds growth time
        });
        
        console.log(`Seed planted at instance ${instanceId}! Growing...`);
      }
      
      this.intersectedId = null; // Reset intersectedId after planting
    }
  }

  update(terrainMesh) {
    this.terrainMesh = terrainMesh;
    
    // Only highlight terrain if we're in planting mode
    const isPlantingMode = this.inventoryManager && this.inventoryManager.isInPlantingMode();
    
    if (isPlantingMode) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObject(this.terrainMesh);
  
      if (intersects.length > 0) {
        const instanceId = intersects[0].instanceId;
  
        // Don't highlight if this block already has a seed or plant
        if (this.plantedSeeds.has(instanceId) || this.growingSeeds.has(instanceId)) {
          if (this.hoveredId !== null && !this.plantedSeeds.has(this.hoveredId) && !this.growingSeeds.has(this.hoveredId)) {
            const color = new THREE.Color(0x6c7a89); // Reset previous hovered color
            this.terrainMesh.instanceColor.setXYZ(this.hoveredId, color.r, color.g, color.b);
          }
          this.hoveredId = null;
          return;
        }
  
        if (instanceId !== this.hoveredId) {
          if (this.hoveredId !== null && !this.plantedSeeds.has(this.hoveredId) && !this.growingSeeds.has(this.hoveredId)) {
            const color = new THREE.Color(0x6c7a89); // Reset previous hovered color
            this.terrainMesh.instanceColor.setXYZ(this.hoveredId, color.r, color.g, color.b);
          }
  
          this.hoveredId = instanceId;
  
          if (!this.plantedSeeds.has(instanceId) && !this.growingSeeds.has(instanceId)) {
            const color = new THREE.Color(0x88ff88); // Light green highlight for planting
            this.terrainMesh.instanceColor.setXYZ(instanceId, color.r, color.g, color.b);
            this.terrainMesh.instanceColor.needsUpdate = true;
          }
        }
      } else {
        if (this.hoveredId !== null && !this.plantedSeeds.has(this.hoveredId) && !this.growingSeeds.has(this.hoveredId)) {
          const color = new THREE.Color(0x6c7a89); // Reset previous hovered color
          this.terrainMesh.instanceColor.setXYZ(this.hoveredId, color.r, color.g, color.b);
          this.terrainMesh.instanceColor.needsUpdate = true;
          this.hoveredId = null;
        }
      }
    } else {
      // If not in planting mode, reset any highlighted blocks
      if (this.hoveredId !== null && !this.plantedSeeds.has(this.hoveredId) && !this.growingSeeds.has(this.hoveredId)) {
        const color = new THREE.Color(0x6c7a89); // Reset to default terrain color
        this.terrainMesh.instanceColor.setXYZ(this.hoveredId, color.r, color.g, color.b);
        this.terrainMesh.instanceColor.needsUpdate = true;
        this.hoveredId = null;
      }
    }
  }

  checkSeedsGrowth(currentTime) {
    // Check planted seeds that are ready to harvest
    this.plantedSeeds.forEach((seed, instanceId) => {
      if (seed.isReadyToHarvest(currentTime)) {
        console.log(`Seed at instance ${instanceId} is ready to harvest! Reward: ${seed.getHarvestReward()}`);
        // You can add more logic here to handle the harvested seeds
        this.plantedSeeds.delete(instanceId);
        
        // Reset block color when harvested
        const color = new THREE.Color(0x6c7a89);
        this.terrainMesh.instanceColor.setXYZ(instanceId, color.r, color.g, color.b);
        this.terrainMesh.instanceColor.needsUpdate = true;
      }
    });
    
    // Check growing seeds that need to become fully grown plants
    this.growingSeeds.forEach((growingData, instanceId) => {
      const elapsedTime = currentTime - growingData.plantTime;
      
      if (elapsedTime >= growingData.growthTime) {
        // Seed has grown into a plant
        console.log(`Seed at instance ${instanceId} has grown into a plant!`);
        
        // Change color to indicate fully grown plant
        const color = new THREE.Color(0x00ff00); // Bright green for grown plant
        this.terrainMesh.instanceColor.setXYZ(instanceId, color.r, color.g, color.b);
        this.terrainMesh.instanceColor.needsUpdate = true;
        
        // Move from growing to planted seeds
        this.plantedSeeds.set(instanceId, growingData.seed);
        this.growingSeeds.delete(instanceId);
      }
    });
  }
}

export { SeedPlantHighlighter };
