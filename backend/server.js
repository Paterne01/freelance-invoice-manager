const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const cors = require('cors');
const { body, validationResult } = require('express-validator');

const app = express();
app.use(express.json());
app.use(cors());

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connecté à MongoDB'))
  .catch(err => console.error('Erreur de connexion MongoDB:', err));

// Modèles
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const InvoiceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  number: { type: String, required: true },
  clientName: { type: String, required: true },
  clientEmail: { type: String, required: true },
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['draft', 'sent', 'paid', 'overdue'], default: 'draft' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Invoice = mongoose.model('Invoice', InvoiceSchema);

// Middleware d'authentification
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).send('Accès refusé. Aucun token fourni.');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).send('Token invalide.');
  }
};

// Routes d'authentification
app.post('/api/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({ email, password: hashedPassword });
      await user.save();
      res.status(201).send('Utilisateur créé');
    } catch (err) {
      res.status(500).send('Erreur lors de la création de l\'utilisateur');
    }
  }
);

app.post('/api/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(400).send('Email ou mot de passe invalide');

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) return res.status(400).send('Email ou mot de passe invalide');

      const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.header('Authorization', token).send({ token });
    } catch (err) {
      res.status(500).send('Erreur lors de la connexion');
    }
  }
);

// Routes des factures
app.get('/api/invoices', authenticate, async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user._id });
    res.json(invoices);
  } catch (err) {
    res.status(500).send('Erreur lors de la récupération des factures');
  }
});

app.post('/api/invoices',
  authenticate,
  [
    body('number').notEmpty(),
    body('clientName').notEmpty(),
    body('clientEmail').isEmail().normalizeEmail(),
    body('items').isArray({ min: 1 }),
    body('dueDate').isISO8601().toDate()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { number, clientName, clientEmail, items, dueDate } = req.body;
      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

      const invoice = new Invoice({
        userId: req.user._id,
        number,
        clientName,
        clientEmail,
        items,
        totalAmount,
        dueDate,
        status: 'draft'
      });

      await invoice.save();
      res.status(201).json(invoice);
    } catch (err) {
      res.status(500).send('Erreur lors de la création de la facture');
    }
  }
);

app.put('/api/invoices/:id', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!invoice) return res.status(404).send('Facture non trouvée');
    res.json(invoice);
  } catch (err) {
    res.status(500).send('Erreur lors de la mise à jour de la facture');
  }
});

app.delete('/api/invoices/:id', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!invoice) return res.status(404).send('Facture non trouvée');
    res.send('Facture supprimée');
  } catch (err) {
    res.status(500).send('Erreur lors de la suppression de la facture');
  }
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));