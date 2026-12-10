import './index.css';
import { renderUsersView } from './views/usersView.js';
import { renderTasksView } from './views/taskView.js';
import { renderPostsView } from './views/postsView.js';

const root = document.querySelector('#root') || document.querySelector('#app');

root.innerHTML = `
  <header class="app-header">
    <h1>Gestor de Equipos y Tareas</h1>
    <nav id="main-nav" class="nav-tabs">
      <button data-view="users" class="tab-btn active">Usuarios</button>
      <button data-view="tasks" class="tab-btn">Tareas y Estadísticas</button>
      <button data-view="posts" class="tab-btn">Avisos y Comentarios</button>
    </nav>
  </header>
  <main id="view-container"></main>
`;

const viewContainer = document.getElementById('view-container');
const nav = document.getElementById('main-nav');

nav.addEventListener('click', (event) => {
  const btn = event.target.closest('button');
  if (!btn) return;

  nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');

  if (btn.dataset.view === 'users') renderUsersView(viewContainer);
  if (btn.dataset.view === 'tasks') renderTasksView(viewContainer);
  if (btn.dataset.view === 'posts') renderPostsView(viewContainer);
});

renderUsersView(viewContainer);