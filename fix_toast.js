import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/OrdersManager.tsx', 'utf8');

code = code.replace(
  'alert(\'Failed to update status\');',
  'toast.error(\'Failed to update status\');'
);

code = code.replace(
  'fetchOrders();\n    } catch',
  'fetchOrders();\n      toast.success(\'Status updated successfully\');\n    } catch'
);

fs.writeFileSync('src/pages/admin/OrdersManager.tsx', code);
