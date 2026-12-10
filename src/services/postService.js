import { apiRequest } from './api.js';

//GET con parámetro de paginación- Listar avisos
export async function getPosts() {
  const response = await apiRequest('/posts?page[size]=10');
  return response.data;
}

//GET por ID- Consultar detalle completo de un aviso
export async function getPostById(id) {
  const response = await apiRequest(`/posts/${id}`);
  return response.data || response;
}

//POST- Publicar nuevo aviso
export async function createPost(postData) {
  return await apiRequest('/posts', {
    method: 'POST',
    body: postData, // { user_id, title, body }
  });
}

// PATCH- Editar título y contenido de un aviso
export async function updatePost(id, postData) {
  return await apiRequest(`/posts/${id}`, {
    method: 'PATCH',
    body: postData, // { title, body }
  });
}

//DELETE- Eliminar aviso
export async function deletePost(id) {
  return await apiRequest(`/posts/${id}`, {
    method: 'DELETE',
  });
}

//GET- Listar comentarios recientes
export async function getComments() {
  const response = await apiRequest('/comments?page[size]=25');
  return response.data;
}

//POST- Publicar comentario en un aviso
export async function createComment(commentData) {
  return await apiRequest('/comments', {
    method: 'POST',
    body: commentData, // { post_id, user_id, body }
  });
}

//DELETE- Eliminar comentario
export async function deleteComment(id) {
  return await apiRequest(`/comments/${id}`, {
    method: 'DELETE',
  });
}