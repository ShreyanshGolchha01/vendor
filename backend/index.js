const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const prisma = require('./src/config/prisma');
const authRoutes = require('./src/routes/authRoutes');
const shipmentRoutes = require('./src/routes/shipmentRoutes');
const vendorRoutes = require('./src/routes/vendorRoutes');
const driverRoutes = require('./src/routes/driverRoutes');
const invoiceRoutes = require('./src/routes/invoiceRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/invoices', invoiceRoutes);

app.get('/', async (req, res) => {
  try {
    await prisma.$connect();
    res.json({ message: 'Vendor Transportation API is running! Database connected ✅' });
  } catch (error) {
    res.json({ message: 'Database connection failed ❌', error: error.message });
  }
});


// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

// Handle 404 routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});