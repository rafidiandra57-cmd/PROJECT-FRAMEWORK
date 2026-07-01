const mysql = require('mysql2/promise');

async function update() {
  const db = await mysql.createConnection({host:'localhost', user:'root', password:'', database:'carimakan_db'});
  try {
    await db.query("UPDATE foods SET image_url='https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Bakso_mi_bihun.jpg/500px-Bakso_mi_bihun.jpg' WHERE name LIKE '%Bakso%'");
    await db.query("UPDATE foods SET image_url='https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Nasi_goreng_indonesia.jpg/500px-Nasi_goreng_indonesia.jpg' WHERE name LIKE '%Nasi Goreng%'");
    await db.query("UPDATE foods SET image_url='https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Mie_Ayam_Pangsit_Jakarta.jpg/500px-Mie_Ayam_Pangsit_Jakarta.jpg' WHERE name LIKE '%Mie Ayam%'");
    await db.query("UPDATE foods SET image_url='https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Sate_Ayam_Madura.jpg/500px-Sate_Ayam_Madura.jpg' WHERE name LIKE '%Sate%'");
    await db.query("UPDATE foods SET image_url='https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Es_campur_bandung.jpg/500px-Es_campur_bandung.jpg' WHERE name LIKE '%Es Campur%'");
    console.log('Images updated.');
  } catch(e) {
    console.error(e);
  } finally {
    db.end();
  }
}
update();
