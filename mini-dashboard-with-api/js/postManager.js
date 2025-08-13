export default class PostManager {
  constructor(api, cache) {
    this.api = api;
    this.cache = cache;
    this.posts = [];
    this.currentPage = 1;
    this.perPage = 10;
    this.sortAsc = true;
    this.searchTerm = "";
    this.minIdFilter = 0;
  }

  async fetchPosts() {
    try {
      const data = await this.api.get('posts');
      this.posts = data;
      this.cache.save('posts', this.posts);
    } catch (err) {
      const cached = this.cache.load('posts');
      if (cached) {
        this.posts = cached;
        alert("Mode hors-ligne — données locales");
      } else {
        throw err;
      }
    }
  }

  getFilteredPosts() {
    let list = [...this.posts];
    if (this.searchTerm) {
      list = list.filter(p => p.title.toLowerCase().includes(this.searchTerm.toLowerCase()));
    }
    if (this.minIdFilter > 0) {
      list = list.filter(p => p.id >= this.minIdFilter);
    }
    return list;
  }

  getPagePosts() {
    const filtered = this.getFilteredPosts();
    const start = (this.currentPage - 1) * this.perPage;
    return filtered.slice(start, start + this.perPage);
  }

  toggleSort() {
    this.sortAsc = !this.sortAsc;
    this.posts.sort((a, b) => this.sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
  }

  async createPost(post) {
    post.id = Date.now(); // temp ID
    this.posts.unshift(post);
    this.cache.save('posts', this.posts);
    try {
      const res = await this.api.post('posts', post);
      post.id = res.id;
    } catch {
      alert("Créé localement (offline)");
    }
  }

  async deletePost(id) {
    this.posts = this.posts.filter(p => p.id !== id);
    this.cache.save('posts', this.posts);
    try {
      await this.api.delete('posts', id);
    } catch {
      alert("Supprimé localement (offline)");
    }
  }

  updatePost(postId, body) {
    const post = this.posts.find(p => p.id === postId);
    if (post) {
      this.cache.save('posts', this.posts);
      this.api.update('posts', postId, body);
    }
  }
}
