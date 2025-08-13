export default class UI {
  constructor(manager) {
    this.manager = manager;
    this.tableBody = document.getElementById('posts-table');
    this.pageInfo = document.getElementById('page-info');

    // Modal elements
    this.modal = document.getElementById('modal');
    this.modalTitle = document.getElementById('modal-title');
    this.modalBody = document.getElementById('modal-body');
    this.modalAuthor = document.getElementById('modal-author');
    this.modalComments = document.getElementById('modal-comments');
    this.closeModalBtn = document.getElementById('close-modal');


    // Edit modal elements
    this.editModal = document.getElementById('editModal');
    this.editForm = document.getElementById('editForm');
    this.postTitle = document.getElementById('postTitle');
    this.postBody = document.getElementById('postBody');
    this.postId = document.getElementById('postId');
    this.saveBtn = document.getElementById('saveEdit');
    this.cancelBtn = document.getElementById('cancelEdit');

    this.closeModalBtn.addEventListener('click', () => this.hideModal());
    this.cancelBtn.addEventListener('click', () => this.hideEditModal());
    // close modal on ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.hideModal();
    });
  }

  renderTable(posts) {
    this.tableBody.innerHTML = "";
    posts.forEach(post => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${this.escape(post.title)}</td>
        <td>${post.userId}</td>
        <td>${this.escape(post.body.substring(0, 100))}</td>
        <td>
          <button data-view="${post.id}">Voir</button>
          <button data-edit="${post.id}">Modifier</button>
          <button data-del="${post.id}">Supprimer</button>
        </td>
      `;
      this.tableBody.appendChild(tr);
    });
    this.pageInfo.textContent = `Page ${this.manager.currentPage}`;
  }

  // Affiche modal avec chargement initial
  async showModalLoading() {
    this.modalTitle.textContent = 'Chargement…';
    this.modalBody.textContent = '';
    this.modalAuthor.textContent = '';
    this.modalComments.innerHTML = '<li>Chargement des commentaires…</li>';
    this.modal.style.display = 'block';
  }

  // Affiche modal edit avec chargement des données
  async showEditModal(post) {
    this.postTitle.value = post.title;
    this.postBody.value = post.body;
    this.postId.value = post.id;
    this.editModal.style.display = 'block';
    this.saveBtn.setAttribute('data-id', post.id);
    // focus sur le premier champ pour accessibilité
    this.postTitle.focus();
  }

  // Remplit la modal avec données
  showModal(post, user, comments) {
    this.modalTitle.textContent = post.title;
    this.modalBody.textContent = post.body;
    this.modalAuthor.textContent = user ? `${user.name} ( ${user.email} )` : `User ID: ${post.userId}`;
    this.renderComments(comments || []);
    this.modal.style.display = 'block';
    // focus pour accessibilité
    this.closeModalBtn.focus();
  }

  renderComments(comments) {
    this.modalComments.innerHTML = '';
    if (!comments || comments.length === 0) {
      this.modalComments.innerHTML = '<li>Aucun commentaire</li>';
      return;
    }
    comments.forEach(c => {
      const li = document.createElement('li');
      li.innerHTML = `<b>${this.escape(c.name)}</b> (${this.escape(c.email)}): ${this.escape(c.body)}`;
      this.modalComments.appendChild(li);
    });
  }

  hideModal() {
    this.modal.style.display = 'none';
  }

  hideEditModal() {
    this.editModal.style.display = 'none';
  }

  showError(message) {
    alert(message);
  }

  // petite protection contre injection (simple)
  escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}
