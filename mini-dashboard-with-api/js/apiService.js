export default class ApiService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, options);
      if (!res.ok) throw new Error(`Erreur réseau: ${res.status}`);
      return res.json();
    } catch (err) {
      throw err;
    }
  }

  get(resource) {
    return this.request(`/${resource}`);
  }

  getById(resource, id) {
    return this.request(`/${resource}/${id}`);
  }

  // nouvelle méthode pratique : commentaires d'un post
  getCommentsByPostId(postId) {
    return this.request(`/posts/${postId}/comments`);
  }

  getUserById(userId) {
    return this.request(`/users/${userId}`);
  }

  post(resource, body) {
    return this.request(`/${resource}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }

  put(resource, id, body) {
    return this.request(`/${resource}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }

  delete(resource, id) {
    return this.request(`/${resource}/${id}`, { method: 'DELETE' });
  }
}
