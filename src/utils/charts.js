import Chart from 'chart.js/auto';

let currentChart = null;

export function renderTasksChart(canvasElement, tasks) {
  // Si ya existe un gráfico dibujado en ese canvas, lo destruimos antes de crear el nuevo
  if (currentChart) {
    currentChart.destroy();
  }

  const completedCount = tasks.filter((t) => t.status === 'done').length;
  const pendingCount = tasks.length - completedCount;

  currentChart = new Chart(canvasElement, {
    type: 'doughnut',
    data: {
      labels: ['Completadas', 'Pendientes'],
      datasets: [
        {
          data: [completedCount, pendingCount],
          backgroundColor: ['#16a34a', '#f59e0b'],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
      },
    },
  });
}