import * as THREE from "/modules/three.module.js";
import { BasicSeed } from "./BasicSeed.js"; // Import the BasicSeed component

class InventoryItem {
  constructor(scene, x, y, z, size, itemType = null) {
    this.scene = scene;
    this.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size, size, size),
      new THREE.MeshBasicMaterial({ color: 0x888888 })
    );
    this.mesh.position.set(x, y, z);
    this.scene.add(this.mesh);

    this.defaultColor = 0x888888; // Default gray color
    this.hoverColor = 0x555555; // Darken color on hover
    this.selectedColor = 0x0000ff; // Bright blue color when selected
    this.isSelected = false;
    this.clickCooldown = false; // Prevent rapid toggling
    this.itemType = itemType; // Store the type of item (e.g., "basic_seed")
  }

  onHover() {
    if (!this.isSelected && !this.clickCooldown) {
      this.mesh.material.color.setHex(this.hoverColor);
    }
  }

  onClick(inventoryManager) {
    if (!this.clickCooldown) {
      // Deselect previously selected item if any
      if (inventoryManager.selectedItem && inventoryManager.selectedItem !== this) {
        inventoryManager.selectedItem.isSelected = false;
        inventoryManager.selectedItem.mesh.material.color.setHex(inventoryManager.selectedItem.defaultColor);
      }
      
      this.isSelected = !this.isSelected; // Toggle selection state
      this.mesh.material.color.setHex(this.isSelected ? this.selectedColor : this.defaultColor);
      
      // Update the selected item reference and planting mode
      if (this.isSelected) {
        inventoryManager.selectedItem = this;
        if (this.itemType === "basic_seed") {
          inventoryManager.isPlantingMode = true;
          console.log("Planting mode activated!");
        } else {
          inventoryManager.isPlantingMode = false;
        }
      } else {
        inventoryManager.selectedItem = null;
        inventoryManager.isPlantingMode = false;
      }
      
      this.clickCooldown = true; // Start cooldown
      setTimeout(() => {
        this.clickCooldown = false; // End cooldown after a short delay
      }, 300); // 300 ms cooldown
    }
  }

  onHoverOut() {
    if (!this.isSelected) {
      this.mesh.material.color.setHex(this.defaultColor);
    }
  }

  update(mouse, raycaster, inventoryManager) {
    const intersects = raycaster.intersectObject(this.mesh);
    if (intersects.length > 0) {
      if (mouse.button === 0 && mouse.clicked && !this.clickCooldown) {
        this.onClick(inventoryManager);
      } else {
        this.onHover();
      }
    } else {
      this.onHoverOut();
    }
  }
}

export class InventoryManager {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.items = [];
    this.mouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.isInteracting = false; // State lock to prevent multiple interactions
    this.selectedItem = null; // Currently selected inventory item
    this.isPlantingMode = false; // Flag to indicate if we're in planting mode

    this.camera = new THREE.OrthographicCamera(
      -12, 12, 1, -1, 1, 1000
    );
    this.camera.position.set(0, -3, 0);
    this.camera.lookAt(0, -11, 0);

    this.renderer = new THREE.WebGLRenderer({ alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight * 0.15);

    this.container = document.createElement("div");
    this.container.style.position = "absolute";
    this.container.style.bottom = "10px";
    this.container.style.left = "50%";
    this.container.style.transform = "translateX(-50%)";
    this.container.style.width = "100%";
    this.container.style.height = "150px";
    this.container.style.border = "3px solid rgba(255, 255, 255, 0.8)";
    this.container.appendChild(this.renderer.domElement);
    document.body.appendChild(this.container);

    this.initItems();
    this.addEventListeners();
  }

  initItems() {
    const arraySize = 16; // 4x4 grid
    const size = 0.9;
    for (let i = 0; i < arraySize; i++) {
      // First slot is a basic seed for this demo
      const itemType = i === 0 ? "basic_seed" : null;
      const color = i === 0 ? 0x00ff00 : 0x888888; // Green for seed, gray for others
      
      const item = new InventoryItem(this.scene, i-arraySize/2, -10, 0, size, itemType);
      if (i === 0) {
        item.mesh.material.color.setHex(color); // Set the seed color
        item.defaultColor = color; // Update default color for the seed
      }
      this.items.push(item);
    }
  }

  addEventListeners() {
    window.addEventListener("mousemove", this.onMouseMove.bind(this));
    window.addEventListener("mousedown", this.onMouseDown.bind(this));
    window.addEventListener("mouseup", this.onMouseUp.bind(this));
  
    window.addEventListener("touchstart", this.onTouchStart.bind(this), false);
    window.addEventListener("touchend", this.onTouchEnd.bind(this), false);
  }
  
  onMouseMove(event) {
    this.updateMousePosition(event);
    this.update();  // Always update on mouse move, not only when not interacting
  }
  
  onMouseDown(event) {
    if (event.button === 0) {
      this.mouse.clicked = true;
      this.isInteracting = true;
      this.update();  // Update to process the click
    }
  }
  
  onMouseUp(event) {
    this.mouse.clicked = false;
    this.isInteracting = false;  // Clear interacting state after mouse up
  }
  
  onTouchStart(event) {
    this.mouse.clicked = true;
    this.isInteracting = true;
    this.updateMousePosition(event.touches[0]);
    this.update();  // Process touch as click
  }
  
  onTouchEnd(event) {
    this.mouse.clicked = false;
    this.isInteracting = false;
  }
  
  updateMousePosition(event) {
    const bounds = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  }
  
  update() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    this.items.forEach((item) => {
      const isIntersecting = this.raycaster.intersectObject(item.mesh).length > 0;
      if (isIntersecting) {
        if (this.mouse.clicked) {
          item.onClick(this); // Pass the inventory manager reference
        } else {
          item.onHover();
        }
      } else {
        item.onHoverOut();
      }
    });
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
  
  // Method to check if we're in planting mode
  isInPlantingMode() {
    return this.isPlantingMode;
  }
  
  // Method to get the currently selected seed type
  getSelectedSeedType() {
    if (this.selectedItem && this.selectedItem.itemType === "basic_seed") {
      return "basic_seed";
    }
    return null;
  }
}