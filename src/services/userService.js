import { apiRequest } from './api.js';

//GET - Listar usuarios
export async function getUsers() {
  const response = await apiRequest('/users');
  return response.data;
}

//GET - Obtener detalle de un usuario por ID
export async function getUserById(id) {
  return await apiRequest(`/users/${id}`);
}

//POST - Crear un nuevo miembro
export async function createUser(userData) {
  return await apiRequest('/users', {
    method: 'POST',
    body: userData, // { name, email, status }
  });
}

//PATCH - Actualizar un miembro existente
export async function updateUser(id, userData) {
  return await apiRequest(`/users/${id}`, {
    method: 'PATCH',
    body: userData,
  });
}

//DELETE - Eliminar un miembro por ID
export async function deleteUser(id) {
  return await apiRequest(`/users/${id}`, {
    method: 'DELETE',
  });
}