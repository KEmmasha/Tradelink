require('dotenv').config();
const mongoose = require('mongoose');
const { searchTradespeople } = require('./src/services/tradespersonService');

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/trade-link');
    console.log("Connected to DB");
    
    console.log("Testing search by category...");
    const res1 = await searchTradespeople({ category: "Carpenter" });
    console.log("Category search complete.", res1.length);
    
    console.log("Testing search by service...");
    const res2 = await searchTradespeople({ search: "Carpenter" });
    console.log("Service search complete.", res2.length);

    console.log("Testing search by location...");
    const res3 = await searchTradespeople({ location: "Kumba" });
    console.log("Location search complete.", res3.length);
    
  } catch(e) {
    console.error("ERROR:", e);
  } finally {
    mongoose.disconnect();
  }
}

test();
