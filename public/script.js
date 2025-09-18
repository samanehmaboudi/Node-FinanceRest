// Gérer la recherche
document.getElementById('search-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const ticker = document.getElementById('ticker-input').value.trim();
  if (ticker) {
    window.location.href = `/ticker=${ticker}`;
  }
});

// Affichage dynamique
const params = new URLSearchParams(window.location.search);
const ticker = params.get('ticker');

if (ticker) {
  const container = document.getElementById('data-container');
  container.innerHTML = `
    <div class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Chargement...</span>
      </div>
    </div>
  `;

  fetch(`/data/${ticker}`)
    .then(res => res.json())
    .then(data => {
      const timeSeries = data['Time Series (5min)'];
      if (!timeSeries) {
        container.innerHTML = `<div class="alert alert-danger">Aucune donnée trouvée pour ${ticker}.</div>`;
        return;
      }

      const entries = Object.entries(timeSeries).slice(0, 5);
      container.innerHTML = `
        <h2 class="text-primary">${ticker.toUpperCase()}</h2>
        <ul class="list-group list-group-flush mt-3">
          ${entries.map(([time, value]) => `
            <li class="list-group-item">
              <strong>${time}</strong> :
              <span class="badge bg-success">Open</span> ${value['1. open']},
              <span class="badge bg-danger">Close</span> ${value['4. close']}
            </li>
          `).join('')}
        </ul>
      `;
    })
    .catch(err => {
      container.innerHTML = `<div class="alert alert-warning">Erreur lors du chargement des données.</div>`;
    });
}
