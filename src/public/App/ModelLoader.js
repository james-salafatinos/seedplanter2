import { GLTFLoader } from "/modules/GLTFLoader.js";

export class ModelLoader {
  constructor(scene) {
    this.scene = scene;
  }

  loadModel(url) {
    const loader = new GLTFLoader();
    loader.load(url, (gltf) => {
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material.map) {
            child.material.map.anisotropy = 4;
          }
        }
      });
      this.scene.add(gltf.scene);
      console.log(gltf);
    });
  }
}
