class BaseRepository<T> {
  // Common database operations can be defined here
  model: T;
  constructor(model: T) {
    this.model = model;
  }
}

export { BaseRepository };
