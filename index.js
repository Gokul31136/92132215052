const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const shortUrls = {};

app.post('/shorturls', (req, res) => {
  const { url, validity, shortcode } = req.body;

  if (!url || !validity || !shortcode) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  if (shortUrls[shortcode]) {
    return res.status(409).json({ error: 'Shortcode already exists.' });
  }

  shortUrls[shortcode] = {
    url,
    createdAt: Date.now(),
    validity: validity * 60 * 1000 // convert minutes to milliseconds
  };

  res.status(201).json({ message: 'Short URL created.', shortcode });
});

app.get('/:shortcode', (req, res) => {
  const shortcode = req.params.shortcode;
  const entry = shortUrls[shortcode];

  if (!entry) return res.status(404).send('Short URL not found.');

  const now = Date.now();
  if (now - entry.createdAt > entry.validity) {
    return res.status(410).send('Short URL has expired.');
  }

  res.redirect(entry.url);
});

app.listen(3000, () => {
  console.log('Server listening on http://localhost:3000');
});
