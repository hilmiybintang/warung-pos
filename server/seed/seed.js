require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB terhubung untuk seed');

    const hashed = await bcrypt.hash('123456789', 10);
    const existing = await User.findOne({ username: 'admin' });

    if (existing) {
      existing.password = hashed;
      existing.mustChangePassword = true;
      await existing.save();
      console.log('✅ Password admin direset ke: 123456789');
    } else {
      await User.create({
        username: 'admin',
        password: hashed,
        role: 'admin',
        mustChangePassword: true
      });
      console.log('✅ Admin dibuat: username=admin, password=123456789');
    }
  } catch (err) {
    console.error('Seed gagal:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();