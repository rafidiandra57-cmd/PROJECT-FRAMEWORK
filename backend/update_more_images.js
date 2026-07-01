const mysql = require('mysql2/promise');

async function update() {
  const db = await mysql.createConnection({host:'localhost', user:'root', password:'', database:'carimakan_db'});
  try {
    await db.query("UPDATE foods SET image_url='/images/jus_alpukat.png' WHERE name LIKE '%Jus Alpukat%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/rendang' WHERE name LIKE '%Rendang%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/soto,ayam' WHERE name LIKE '%Soto Ayam%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/pempek' WHERE name LIKE '%Pempek%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/ayam,geprek' WHERE name LIKE '%Ayam Geprek%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/brownies' WHERE name LIKE '%Brownies%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/martabak' WHERE name LIKE '%Martabak%'");
    await db.query("UPDATE foods SET image_url='https://loremflickr.com/500/500/iced,coffee' WHERE name LIKE '%Kopi%'");
    console.log('Images updated to loremflickr paths.');
  } catch(e) {
    console.error(e);
  } finally {
    db.end();
  }
}
update();
