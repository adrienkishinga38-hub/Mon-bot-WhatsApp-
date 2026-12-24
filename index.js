import express from 'express';

const app = express();
app.use(express.json());

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_NUMBER_ID;
const VERIFY = process.env.VERIFY_TOKEN;

app.get('/', (req, res) => {
  res.send('Bot WhatsApp en ligne');
});

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === VERIFY) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  res.sendStatus(200);
  const msg = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!msg || msg.type !== 'text') return;

  const texte = msg.text.body.trim().toLowerCase();
  let reponse = "Bonjour et bienvenue !\n\nTape 1 pour les prix\nTape 2 pour les horaires\nTape 3 pour l'adresse";

  if (texte === '1') reponse = 'Nos prix commencent a 10$.';
  if (texte === '2') reponse = 'Nous sommes ouverts de 8h a 18h, du lundi au samedi.';
  if (texte === '3') reponse = 'Nous sommes a Lubumbashi.';

  await fetch(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: msg.from,
      type: 'text',
      text: { body: reponse }
    })
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Bot lance sur le port ' + PORT));
