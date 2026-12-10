import Swal from 'sweetalert2';

export function showSuccess(message) {
  Swal.fire({
    icon: 'success',
    title: 'Operación completada',
    text: message,
    timer: 2000,
    showConfirmButton: false,
  });
}

export function showError(message) {
  Swal.fire({
    icon: 'error',
    title: 'Ha ocurrido un error',
    text: message,
  });
}

export async function confirmDelete(itemName) {
  const result = await Swal.fire({
    icon: 'warning',
    title: `¿Eliminar a "${itemName}"?`,
    text: 'Esta acción borrará el registro de la API de forma permanente.',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
  });

  return result.isConfirmed;
}