// Storage interface for BrandViva AI
// Currently using in-memory storage for generation tracking

export interface IStorage {
  // Placeholder for future features like generation history
}

export class MemStorage implements IStorage {
  constructor() {
    // Initialize storage
  }
}

export const storage = new MemStorage();
