import * as THREE from "/modules/three.module.js";

class TerrainBlock {
    constructor(size, material) {
        this.geometry = new THREE.BoxGeometry(size, size, size);
        this.material = material;
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.defaultColor = material.color.clone(); // Save the default color
        this.highlightColor = new THREE.Color(0xffff00); // Highlight color (yellow)
    }

    getMatrix(x, y, z) {
        const matrix = new THREE.Matrix4();
        matrix.makeTranslation(x, y, z);
        return matrix;
    }

}

export { TerrainBlock };
