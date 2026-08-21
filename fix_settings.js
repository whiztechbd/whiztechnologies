import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/SettingsManager.tsx', 'utf8');

// The issue is an extra </div> after the bangla qr settings in SettingsManager
code = code.replace(
  '</div>\n        </div>\n\n        {/* Footer & Contact Information */}',
  '</div>\n\n        {/* Footer & Contact Information */}'
);
fs.writeFileSync('src/pages/admin/SettingsManager.tsx', code);
