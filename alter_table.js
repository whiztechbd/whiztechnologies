import { createClient } from '@libsql/client';
const sqliteClient = createClient({
  url: 'file:sqlite.db',
});
async function run() {
  try {
    await sqliteClient.execute('ALTER TABLE orders ADD COLUMN transaction_id TEXT;');
    console.log("Column added");
  } catch (e) {
    console.log(e.message);
  }
}
run();
