import fs from 'fs';
import { execSync } from 'child_process';

const files = execSync('find src -type f -name "*.tsx" -o -name "*.ts"').toString().split('\n').filter(Boolean);

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  // Replace .then(res => res.json())
  if (content.includes('res => res.json()')) {
    content = content.replace(/res => res\.json\(\)/g, "res => res.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await res.json()
  if (content.includes('await res.json()')) {
    content = content.replace(/await res\.json\(\)/g, "await res.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await resOrders.json()
  if (content.includes('await resOrders.json()')) {
    content = content.replace(/await resOrders\.json\(\)/g, "await resOrders.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await resCustom.json()
  if (content.includes('await resCustom.json()')) {
    content = content.replace(/await resCustom\.json\(\)/g, "await resCustom.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await profileRes.json()
  if (content.includes('await profileRes.json()')) {
    content = content.replace(/await profileRes\.json\(\)/g, "await profileRes.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await ordersRes.json()
  if (content.includes('await ordersRes.json()')) {
    content = content.replace(/await ordersRes\.json\(\)/g, "await ordersRes.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }
  
  // Replace await response.json()
  if (content.includes('await response.json()')) {
    content = content.replace(/await response\.json\(\)/g, "await response.text().then(t => t ? JSON.parse(t) : {})");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
  }
}
