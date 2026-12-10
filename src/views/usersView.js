import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../services/userService.js';
import { showSuccess, showError, confirmDelete } from '../utils/alerts.js';
import Swal from 'sweetalert2';

export async function renderUsersView(container) {
  container.innerHTML = `
    <section class="card">
      <h2>Añadir miembro al equipo</h2>
      <form id="user-form" class="form-row">
        <input type="text" id="user-name" placeholder="Nombre completo" required />
        <input type="email" id="user-email" placeholder="Correo electrónico" required />
        <select id="user-status">
          <option value="active">Activo</option>
          <option value="inactive">Inactivo</option>
        </select>
        <button type="submit">Crear usuario</button>
      </form>
    </section>

    <section class="card">
      <h2>Miembros del equipo</h2>
      <div id="users-list">Cargando usuarios desde GoREST...</div>
    </section>
  `;

  const form = document.getElementById('user-form');
  const listContainer = document.getElementById('users-list');

  // Evento para crear usuario (POST)
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const newUser = {
      name: document.getElementById('user-name').value.trim(),
      email: document.getElementById('user-email').value.trim(),
      status: document.getElementById('user-status').value,
    };

    try {
      await createUser(newUser);
      showSuccess('Miembro creado correctamente');
      form.reset();
      await loadUsers(listContainer);
    } catch (error) {
      showError(error.message);
    }
  });

  await loadUsers(listContainer);
}

async function loadUsers(listContainer) {
  try {
    const users = await getUsers();

    listContainer.innerHTML = users
      .map(
        (user) => `
        <div class="item-row">
          <div>
            <strong>${user.name}</strong> (${user.email})
            <span class="badge ${user.status}">${user.status}</span>
            ${user.read_only ? '<small class="readonly-tag">Muestra (solo lectura)</small>' : ''}
          </div>
          <div class="actions">
            <button data-action="detail" data-id="${user.id}">Ver ficha</button>
            ${
              !user.read_only
                ? `
                <button data-action="toggle" data-id="${user.id}" data-status="${user.status}">
                  Cambiar estado
                </button>
                <button data-action="delete" data-id="${user.id}" data-name="${user.name}" class="btn-danger">
                  Eliminar
                </button>
              `
                : ''
            }
          </div>
        </div>
      `
      )
      .join('');

    // Delegación de eventos para los botones de cada fila
    listContainer.onclick = async (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;

      const { action, id, status, name } = btn.dataset;

      try {
        if (action === 'detail') {
          const detail = await getUserById(id);
          Swal.fire({
            title: detail.name,
            html: `<p><strong>ID:</strong> ${detail.id}</p>
                   <p><strong>Email:</strong> ${detail.email}</p>
                   <p><strong>Estado:</strong> ${detail.status}</p>`,
          });
        }

        if (action === 'toggle') {
          const nextStatus = status === 'active' ? 'inactive' : 'active';
          await updateUser(id, { status: nextStatus });
          showSuccess(`Estado cambiado a ${nextStatus}`);
          await loadUsers(listContainer);
        }

        if (action === 'delete') {
          const confirmed = await confirmDelete(name);
          if (!confirmed) return;
          await deleteUser(id);
          showSuccess('Usuario eliminado');
          await loadUsers(listContainer);
        }
      } catch (error) {
        showError(error.message);
      }
    };
  } catch (error) {
    listContainer.innerHTML = `<p class="error">Error al cargar usuarios: ${error.message}</p>`;
  }
}