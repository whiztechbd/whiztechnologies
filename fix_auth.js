import fs from 'fs';
let content = fs.readFileSync('src/store/auth.ts', 'utf8');
content = content.replace(
  /initialUser = JSON\.parse\(storedUser\);/g,
  "initialUser = typeof storedUser === 'string' && storedUser.trim() !== '' && storedUser !== 'undefined' ? JSON.parse(storedUser) : null;"
);
fs.writeFileSync('src/store/auth.ts', content);
