export default class CacheService {
  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  load(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
  has(key) {
    return localStorage.getItem(key) !== null;
  }
}
