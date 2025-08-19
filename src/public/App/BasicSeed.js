class BasicSeed {
    constructor(timeToHarvest, probabilityOfGrowth, rewardAtHarvest) {
      this.timeToHarvest = timeToHarvest;
      this.probabilityOfGrowth = probabilityOfGrowth;
      this.rewardAtHarvest = rewardAtHarvest;
      this.plantedAt = null;
    }
  
    plant(time) {
      this.plantedAt = time;
    }
  
    isReadyToHarvest(currentTime) {
      if (this.plantedAt === null) return false;
      return currentTime - this.plantedAt >= this.timeToHarvest;
    }
  
    getHarvestReward() {
      if (Math.random() <= this.probabilityOfGrowth) {
        return this.rewardAtHarvest;
      }
      return null; // Or some other outcome if the growth fails
    }
  }
  
  export { BasicSeed };
  