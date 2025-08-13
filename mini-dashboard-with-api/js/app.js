import ApiService from "./apiService.js";
import CacheService from "./cacheService.js";
import PostManager from "./postManager.js";
import UI from "./ui.js";

const api = new ApiService("https://jsonplaceholder.typicode.com");
const cache = new CacheService();
const manager = new PostManager(api, cache);
const ui = new UI(manager);

async function init() {
  await manager.fetchPosts();
  ui.renderTable(manager.getPagePosts());
}
init();

// Pagination
document.getElementById("next-page").addEventListener("click", () => {
  manager.currentPage++;
  ui.renderTable(manager.getPagePosts());
});
document.getElementById("prev-page").addEventListener("click", () => {
  if (manager.currentPage > 1) manager.currentPage--;
  ui.renderTable(manager.getPagePosts());
});

// Recherche avec debounce
let debounceTimer;
document.getElementById("search").addEventListener("input", (e) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    manager.searchTerm = e.target.value;
    manager.currentPage = 1;
    ui.renderTable(manager.getPagePosts());
  }, 300);
});

// Filtre ID
document.getElementById("filter-id").addEventListener("input", (e) => {
  manager.minIdFilter = parseInt(e.target.value) || 0;
  manager.currentPage = 1;
  ui.renderTable(manager.getPagePosts());
});

// Création de post
document.getElementById("new-post").addEventListener("click", async () => {
  const title = prompt("Titre ?");
  if (!title || title.length < 3) return alert("Titre min 3 caractères");
  const body = prompt("Contenu ?");
  if (!body || body.length < 10) return alert("Contenu min 10 caractères");
  const userId = parseInt(prompt("User ID ?")) || 1;
  await manager.createPost({ title, body, userId });
  ui.renderTable(manager.getPagePosts());
});

// Délégation d'événements : Voir / Supprimer
document.getElementById("posts-table").addEventListener("click", async (e) => {
  // SUPPRIMER
  if (e.target.dataset.del) {
    if (confirm("Supprimer ce post ?")) {
      await manager.deletePost(parseInt(e.target.dataset.del));
      ui.renderTable(manager.getPagePosts());
    }
    return;
  }

  // VOIR -> ouvrir modal, charger user + comments (avec cache fallback)
  if (e.target.dataset.view) {
    const postId = parseInt(e.target.dataset.view);
    const post = manager.posts.find((p) => p.id === postId);
    if (!post) return ui.showError("Post introuvable");

    // affichage modal en mode chargement
    ui.showModalLoading();

    // 1) récupérer user (cache key: user_{id})
    const userKey = `user_${post.userId}`;
    let user = cache.load(userKey);
    try {
      // essaye fetch si pas en cache
      if (!user) {
        user = await api.getUserById(post.userId);
        cache.save(userKey, user);
      } else {
        // on a du cache ; on peut tenter une rafraîchissement background (optional)
        // (omitted for simplicité)
      }
    } catch (err) {
      // fallback : user = null (ui montrera userId)
      console.warn("Impossible de charger user, fallback cache", err);
      user = cache.load(userKey) || null;
    }

    // 2) récupérer commentaires (cache key: comments_post_{id})
    const commentsKey = `comments_post_${postId}`;
    let comments = cache.load(commentsKey);
    try {
      if (!comments) {
        comments = await api.getCommentsByPostId(postId);
        cache.save(commentsKey, comments);
      }
    } catch (err) {
      console.warn("Impossible de charger comments, fallback cache", err);
      comments = cache.load(commentsKey) || [];
    }

    // 3) afficher modal avec les données récupérées
    ui.showModal(post, user, comments);
  }

  // MODIFIER -> ouvrir modal avec formulaire
  if (e.target.dataset.edit) {
    const postId = parseInt(e.target.dataset.edit);
    const post = manager.posts.find((p) => p.id === postId);
    if (!post) return ui.showError("Post introuvable");
    ui.showEditModal(post);
  }

  document.getElementById("editForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const postId = document.getElementById("postId").value;
    const newBody = document.getElementById("postBody").value;
    const newTitle = document.getElementById("postTitle").value;

    if (!newTitle || newTitle.length < 3) {
      return alert("Titre min 3 caractères");
    }
    if (!newBody || newBody.length < 10) {
      return alert("Contenu min 10 caractères");
    }

    // Envoi au serveur
    updatePost(postId, { title: newTitle, body: newBody });

    ui.hideEditModal();
  });

  const updatePost = (postId, { title, body }) => {
    if (navigator.onLine) {
      this.manager.updatePost(postId, { title, body });
    } else {
      enqueueAction({ type: "update", postId, content: { title, body } });
    }
  };
});

// let actionQueue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');

// function enqueueAction(action) {
//   actionQueue.push(action);
//   localStorage.setItem('offlineQueue', JSON.stringify(actionQueue));
// }

// window.addEventListener('online', () => {
//   retryQueue();
// });

// function retryQueue() {
//   if (actionQueue.length === 0) return;

//   const pending = [...actionQueue];
//   actionQueue = [];

//   pending.forEach(action => {
//     if (action.type === 'update') {
//       fetch(`/posts/${action.postId}`, {
//         method: 'PATCH',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ content: action.content })
//       })
//       .then(res => {
//         if (!res.ok) throw new Error('Erreur serveur');
//       })
//       .catch(err => {
//         console.log("Nouvel échec, remise en file :", err);
//         enqueueAction(action);
//       });
//     }
//   });
// }

