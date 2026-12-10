import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import { getUsers } from '../services/userService.js';
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getComments,
  createComment,
  deleteComment,
} from '../services/postService.js';
import { renderIcons } from '../utils/icons.js';
import { showSuccess, showError, confirmDelete } from '../utils/alerts.js';

let cachedUsers = [];
let cachedPosts = [];

export async function renderPostsView(container) {
  container.innerHTML = `
    <section class="card">
      <h2><i data-lucide="megaphone"></i> Publicar nuevo aviso</h2>
      <form id="post-form" class="form-col">
        <select id="post-user" required>
          <option value="">Cargando autores...</option>
        </select>
        <input type="text" id="post-title" placeholder="Título del aviso" required />
        <textarea id="post-body" rows="3" placeholder="Escribe el comunicado para el equipo..." required></textarea>
        <button type="submit" class="btn-icon">
          <i data-lucide="send"></i> Publicar aviso
        </button>
      </form>
    </section>

    <section class="card">
      <h2><i data-lucide="message-square"></i> Tablón de avisos y comentarios</h2>
      <div id="posts-list">Cargando avisos desde GoREST...</div>
    </section>
  `;

  renderIcons(container);

  const form = document.getElementById('post-form');
  const userSelect = document.getElementById('post-user');
  const listContainer = document.getElementById('posts-list');

  try {
    cachedUsers = await getUsers();
    userSelect.innerHTML = cachedUsers
      .map((u) => `<option value="${u.id}">${u.name}</option>`)
      .join('');
  } catch {
    userSelect.innerHTML = `<option value="">Error al cargar usuarios</option>`;
  }

  // Alta de aviso (POST) con validación de título duplicado
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = document.getElementById('post-title').value.trim();
    const body = document.getElementById('post-body').value.trim();
    const user_id = userSelect.value;

    const isDuplicate = cachedPosts.some(
      (p) => p.title.trim().toLowerCase() === title.toLowerCase()
    );
    if (isDuplicate) {
      showError('Ya existe un aviso publicado con ese mismo título');
      return;
    }

    try {
      await createPost({ user_id, title, body });
      showSuccess('Aviso publicado en el tablón');
      form.reset();
      await loadPostsAndComments(listContainer);
    } catch (error) {
      showError(error.message);
    }
  });

  await loadPostsAndComments(listContainer);
}

async function loadPostsAndComments(listContainer) {
  try {
    const [posts, comments] = await Promise.all([getPosts(), getComments()]);
    cachedPosts = posts;

    const userOptionsHtml = cachedUsers
      .map((u) => `<option value="${u.id}">${u.name}</option>`)
      .join('');

    listContainer.innerHTML = posts
      .map((post) => {
        const author = cachedUsers.find((u) => String(u.id) === String(post.user_id));
        const authorName = author ? author.name : `Usuario #${post.user_id}`;
        const formattedDate = post.created_at
          ? dayjs(post.created_at).format('DD/MM/YYYY HH:mm')
          : 'Reciente';

        const postComments = comments.filter(
          (c) => String(c.post_id) === String(post.id)
        );

        const commentsHtml = postComments.length
          ? postComments
              .map((comment) => {
                const cAuthor = cachedUsers.find(
                  (u) => String(u.id) === String(comment.user_id)
                );
                const cAuthorName = cAuthor
                  ? cAuthor.name
                  : `Usuario #${comment.user_id}`;

                return `
                  <div class="comment-item">
                    <div>
                      <strong>${cAuthorName}:</strong> ${comment.body}
                    </div>
                    ${
                      !comment.read_only
                        ? `<button type="button" data-action="delete-comment" data-id="${comment.id}" class="btn-danger btn-sm" title="Eliminar comentario">
                            <i data-lucide="trash-2"></i>
                          </button>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')
          : `<p class="meta-text">Sin comentarios todavía.</p>`;

        return `
          <article class="post-card">
            <div class="post-header">
              <div>
                <h3>${post.title}</h3>
                <div class="meta-text icon-line">
                  <i data-lucide="user"></i> ${authorName} · ${formattedDate}
                </div>
              </div>
              <div class="actions">
                <button type="button" data-action="detail-post" data-id="${post.id}" class="btn-icon">
                  <i data-lucide="eye"></i> Ver
                </button>
                ${
                  !post.read_only
                    ? `
                    <button type="button" data-action="edit-post" data-id="${post.id}" class="btn-icon">
                      <i data-lucide="pencil"></i> Editar
                    </button>
                    <button type="button" data-action="delete-post" data-id="${post.id}" data-title="${post.title}" class="btn-danger btn-icon">
                      <i data-lucide="trash-2"></i> Borrar
                    </button>
                  `
                    : '<small class="readonly-tag">Muestra (solo lectura)</small>'
                }
              </div>
            </div>

            <p class="post-body">${post.body}</p>

            <div class="comments-box">
              <strong>Comentarios (${postComments.length})</strong>
              <div class="comments-list">${commentsHtml}</div>

              <form class="comment-form" data-post-id="${post.id}">
                <select name="user_id" required>${userOptionsHtml}</select>
                <input type="text" name="body" placeholder="Escribe un comentario..." required />
                <button type="submit" class="btn-icon">
                  <i data-lucide="send"></i> Comentar
                </button>
              </form>
            </div>
          </article>
        `;
      })
      .join('');

    // Reemplaza todos los <i data-lucide="..."> recién inyectados por sus SVG
    renderIcons(listContainer);

    // Delegación de clics para Ver, Editar, Borrar aviso y Borrar comentario
    listContainer.onclick = async (event) => {
      const btn = event.target.closest('button');
      if (!btn || !btn.dataset.action) return;

      const { action, id, title } = btn.dataset;

      try {
        if (action === 'detail-post') {
          const detail = await getPostById(id);
          Swal.fire({
            title: detail.title,
            html: `<p style="text-align:left">${detail.body}</p>
                   <hr style="margin:1rem 0;border:none;border-top:1px solid #e5e7eb" />
                   <small>ID: ${detail.id}</small>`,
            confirmButtonText: 'Cerrar',
          });
        }

        if (action === 'edit-post') {
          const current = cachedPosts.find((p) => String(p.id) === String(id));
          if (!current) return;

          const { value: updated } = await Swal.fire({
            title: 'Editar aviso',
            html: `
              <input id="swal-post-title" class="swal2-input" value="${current.title.replace(/"/g, '"')}" placeholder="Título" />
              <textarea id="swal-post-body" class="swal2-textarea" placeholder="Contenido">${current.body}</textarea>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
              const newTitle = document.getElementById('swal-post-title').value.trim();
              const newBody = document.getElementById('swal-post-body').value.trim();
              if (!newTitle || !newBody) {
                Swal.showValidationMessage('Título y contenido son obligatorios');
                return false;
              }
              return { title: newTitle, body: newBody };
            },
          });

          if (!updated) return;
          await updatePost(id, updated);
          showSuccess('Aviso actualizado');
          await loadPostsAndComments(listContainer);
        }

        if (action === 'delete-post') {
          const confirmed = await confirmDelete(title);
          if (!confirmed) return;
          await deletePost(id);
          showSuccess('Aviso eliminado');
          await loadPostsAndComments(listContainer);
        }

        if (action === 'delete-comment') {
          const confirmed = await confirmDelete('este comentario');
          if (!confirmed) return;
          await deleteComment(id);
          showSuccess('Comentario eliminado');
          await loadPostsAndComments(listContainer);
        }
      } catch (error) {
        showError(error.message);
      }
    };

    // Delegación de envío para los formularios de comentarios
    listContainer.onsubmit = async (event) => {
      const commentForm = event.target.closest('.comment-form');
      if (!commentForm) return;
      event.preventDefault();

      const post_id = commentForm.dataset.postId;
      const user_id = commentForm.elements.user_id.value;
      const body = commentForm.elements.body.value.trim();

      try {
        await createComment({ post_id, user_id, body });
        showSuccess('Comentario añadido');
        await loadPostsAndComments(listContainer);
      } catch (error) {
        showError(error.message);
      }
    };
  } catch (error) {
    listContainer.innerHTML = `<p class="error">Error al cargar avisos: ${error.message}</p>`;
  }
}