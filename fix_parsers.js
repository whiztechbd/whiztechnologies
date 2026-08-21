import fs from 'fs';

let f1 = fs.readFileSync('src/pages/admin/BannersManager.tsx', 'utf8');
f1 = f1.replace(/JSON\.parse\(data\.heroBanners\)/g, "data.heroBanners.trim() ? JSON.parse(data.heroBanners) : []");
fs.writeFileSync('src/pages/admin/BannersManager.tsx', f1);

let f2 = fs.readFileSync('src/components/HeroSlider.tsx', 'utf8');
f2 = f2.replace(/JSON\.parse\(data\.heroBanners\)/g, "data.heroBanners.trim() ? JSON.parse(data.heroBanners) : []");
fs.writeFileSync('src/components/HeroSlider.tsx', f2);

let f3 = fs.readFileSync('src/pages/IptvPage.tsx', 'utf8');
f3 = f3.replace(/JSON\.parse\(pkg\.features\)/g, "pkg.features.trim() ? JSON.parse(pkg.features) : []");
fs.writeFileSync('src/pages/IptvPage.tsx', f3);
