import dayjs from 'dayjs';
import { getUsers } from '../services/userService.js';
import {
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
} from '../services/taskService.js';
import { renderTasksChart } from '../utils/charts.js';
import { showSuccess, showError, confirmDelete } from '../utils/alerts.js';

let cachedUsers = [];

export async function renderTasksView(container) {
  container.innerHTML = `
    <div class="grid-two">
      <section class="card">
        <h2>Nueva tarea</h2>
        <form id="task-form" class="form-col">
          <input type="text" id="task-title" placeholder="Descripción de la tarea" required />
          <select id="task-user" required>
            <option value="">Cargando usuarios...</option>
          </select>
          <button type="submit">Añadir tarea</button>
        </form>
      </section>

      <section class="card">
        <h2>Progreso de tareas</h2>
        <div class="chart-box">
          <canvas id="tasks-chart"></canvas>
        </div>
      </section>
    </div>

    <section class="card">
      <h2>Listado de tareas</h2>
      <div id="tasks-list">Cargando tareas desde GoREST...</div>
    </section>
  `;

  const form = document.getElementById('task-form');
  const userSelect = document.getElementById('task-user');
  const listContainer = document.getElementById('tasks-list');
  const chartCanvas = document.getElementById('tasks-chart');

  // Rellenamos el select con usuarios reales de la API para tener un user_id válido
  try {
    cachedUsers = await getUsers();
    userSelect.innerHTML = cachedUsers
        .map((u) => `<option value="${u.id}">${u.name}</option>`)
        .join('');
    } catch {
    userSelect.innerHTML = `<option value="">Error al cargar usuarios</option>`;
    }

  // Evento para crear tarea (POST)
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const newTask = {
      title: document.getElementById('task-title').value.trim(),
      user_id: userSelect.value,
      status: 'todo',
    };

    try {
      await createTask(newTask);
      showSuccess('Tarea creada correctamente');
      form.reset();
      await loadTasks(listContainer, chartCanvas);
    } catch (error) {
      showError(error.message);
    }
  });

  await loadTasks(listContainer, chartCanvas);
}

async function loadTasks(listContainer, chartCanvas) {
  try {
    const tasks = await getTasks();

    // Actualizamos el gráfico con los datos recién traídos
    renderTasksChart(chartCanvas, tasks);

    listContainer.innerHTML = tasks
      .map((task) => {
        const owner = cachedUsers.find((u) => String(u.id) === String(task.user_id));        const ownerName = owner ? owner.name : `Usuario #${task.user_id}`;
        const isCompleted = task.status === 'done';
        const rawDate = task.due_on || task.created_at;
        const formattedDate = rawDate
          ? dayjs(rawDate).format('DD/MM/YYYY')
          : 'Sin fecha';

        return `
          <div class="item-row">
            <div>
              <strong>${task.title}</strong>
              <span class="badge ${isCompleted ? 'active' : 'inactive'}">
                ${isCompleted ? 'Completada' : 'Pendiente'}
              </span>
              <div class="meta-text">Asignada a: <strong>${ownerName}</strong> · Fecha: ${formattedDate}</div>
            </div>
            <div class="actions">
              ${
                !task.read_only
                  ? `
                  <button data-action="toggle" data-id="${task.id}" data-status="${task.status}">
                    ${isCompleted ? 'Reabrir' : 'Completar'}
                  </button>
                  <button data-action="delete" data-id="${task.id}" data-title="${task.title}" class="btn-danger">
                    Eliminar
                  </button>
                `
                  : '<small class="readonly-tag">Muestra (solo lectura)</small>'
              }
            </div>
          </div>
        `;
      })
      .join('');

    listContainer.onclick = async (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;

      const { action, id, status, title } = btn.dataset;

      try {
        if (action === 'toggle') {
          const nextStatus = status === 'done' ? 'todo' : 'done';
          await updateTaskStatus(id, nextStatus);
          showSuccess(`Tarea marcada como ${nextStatus}`);
          await loadTasks(listContainer, chartCanvas);
        }

        if (action === 'delete') {
          const confirmed = await confirmDelete(title);
          if (!confirmed) return;
          await deleteTask(id);
          showSuccess('Tarea eliminada');
          await loadTasks(listContainer, chartCanvas);
        }
      } catch (error) {
        showError(error.message);
      }
    };
  } catch (error) {
    listContainer.innerHTML = `<p class="error">Error al cargar tareas: ${error.message}</p>`;
  }
}