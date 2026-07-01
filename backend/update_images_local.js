const mysql = require('mysql2/promise');

async function update() {
  const db = await mysql.createConnection({host:'localhost', user:'root', password:'', database:'carimakan_db'});
  try {
    await db.query("UPDATE foods SET image_url='/images/bakso.png' WHERE name LIKE '%Bakso%'");
    await db.query("UPDATE foods SET image_url='/images/nasgor.png' WHERE name LIKE '%Nasi Goreng%'");
    await db.query("UPDATE foods SET image_url='/images/mieayam.png' WHERE name LIKE '%Mie Ayam%'");
    await db.query("UPDATE foods SET image_url='/images/sate.png' WHERE name LIKE '%Sate%'");
    await db.query("UPDATE foods SET image_url='/images/escampur.png' WHERE name LIKE '%Es Campur%'");
    console.log('Images updated to local paths.');
  } catch(e) {
    console.error(e);
  } finally {
    db.end();
  }
}
update();
