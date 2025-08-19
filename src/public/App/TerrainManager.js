import * as THREE from "/modules/three.module.js";
import { TerrainBlock } from "./TerrainBlock.js";
import { noise } from "/modules/noise.js"; // Adjust the path to where your noise module is located

export class TerrainManager {
  constructor(scene, blockSize = 1, gridSize = 100, heightFactor = 3) {
    this.scene = scene;
    this.blockSize = blockSize;
    this.gridSize = gridSize;
    this.heightFactor = heightFactor;
    this.blocks = [];

    this.material = new THREE.MeshStandardMaterial({ color: 0x6c7a89 });
    this.noiseGenerator = new noise.Noise({
      scale: 50,
      octaves: 4,
      persistence: 0.5,
      lacunarity: 2.0,
      exponentiation: 4,
      height: 100,
      seed: 1,
      noiseType: "perlin", // Choose 'simplex' or 'perlin'
    });
    console.log("cons", this.noiseGenerator.Get(1, 1));

    this.createTerrain();
  }

  createTerrain() {
    const block = new TerrainBlock(this.blockSize, this.material);
    this.terrainMesh = new THREE.InstancedMesh(
      block.geometry,
      block.material,
      this.gridSize * this.gridSize
    );
    this.terrainMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.terrainMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.gridSize * this.gridSize * 3), 3);
    
    let id = 0;

    for (let x = 0; x < this.gridSize; x++) {
      for (let z = 0; z < this.gridSize; z++) {
        const y = this.noiseGenerator.Get(x, z) / this.heightFactor;

        const matrix = block.getMatrix(
          x * this.blockSize - (this.gridSize * this.blockSize) / 2,
          y,
          z * this.blockSize - (this.gridSize * this.blockSize) / 2
        );
        this.terrainMesh.setMatrixAt(id, matrix);

        const color = new THREE.Color(0x6c7a89);
        this.terrainMesh.instanceColor.setXYZ(id, color.r, color.g, color.b);
        
        id++;
      }
    }

    this.terrainMesh.instanceMatrix.needsUpdate = true;
    this.terrainMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.terrainMesh);
    this.blocks.push(this.terrainMesh);
  }
  getHeightAtPosition(x, z) {
    // Convert world coordinates x and z to local grid coordinates
    const gridX = Math.floor(
      (x + (this.gridSize * this.blockSize) / 2) / this.blockSize
    );
    const gridZ = Math.floor(
      (z + (this.gridSize * this.blockSize) / 2) / this.blockSize
    );

    // Safeguard to ensure we don't query outside the bounds of the grid
    if (
      gridX < 0 ||
      gridX >= this.gridSize ||
      gridZ < 0 ||
      gridZ >= this.gridSize
    ) {
      return 0; // Default to ground level or a custom default
    }

    // Calculate the actual height using the noise generator
    const noiseValue = this.noiseGenerator.Get(gridX, gridZ);
    const terrainHeight = noiseValue / this.heightFactor;
    return terrainHeight;
  }

  update(){
    return {
      
    }
  }
}
