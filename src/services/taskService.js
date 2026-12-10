import { apiRequest } from './api.js';

//GET- Listar tareas
export async function getTasks() {
  const response = await apiRequest('/tasks');
  return response.data;
}

//POST- Crear tarea asignada a un usuario
export async function createTask(taskData) {
  return await apiRequest('/tasks', {
    method: 'POST',
    body: taskData, // { user_id, title, status }
  });
}

//PATCH- Marcar como completada o pendiente
export async function updateTaskStatus(id, status) {
  return await apiRequest(`/tasks/${id}`, {
    method: 'PATCH',
    body: { status },
  });
}

//DELETE- Eliminar tarea
export async function deleteTask(id) {
  return await apiRequest(`/tasks/${id}`, {
    method: 'DELETE',
  });
}