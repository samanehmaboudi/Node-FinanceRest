const express = require('express');
const app = express();
const fs = require('fs');
const config = require('./config');
const request = require('request');
const path = require('path');


// Sert les fichiers statiques (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// Route : récupère les données de l’API et les enregistre
app.get('/ticker=:id', function (req, res) {
  const ticker = req.params.id;
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${ticker}&interval=5min&apikey=${config.API_KEY}`;

  request.get({ url, json: true }, (err, response, data) => {
    if (err || response.statusCode !== 200) {
      return res.status(500).send('Erreur lors de la récupération des données');
    }

    fs.writeFile(`${ticker}.json`, JSON.stringify(data), (err) => {
      if (err) return res.status(500).send('Erreur lors de l\'enregistrement');
      res.redirect(`/view?ticker=${ticker}`);
    });
  });
});

// Route : sert la page HTML
app.get('/view', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route : lit le fichier JSON et l’envoie au frontend
app.get('/data/:id', (req, res) => {
  const filePath = `${__dirname}/${req.params.id}.json`;
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(404).send({ error: 'Fichier introuvable' });
    res.json(JSON.parse(data));
  });
});

// Lancer le serveur
const PORT = config.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});
