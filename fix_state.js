import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/OrdersManager.tsx', 'utf8');

code = code.replace(
  'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');',
  'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');\n  const [viewingOrder, setViewingOrder] = useState<any>(null);\n  const [loadingDetails, setLoadingDetails] = useState(false);'
);

fs.writeFileSync('src/pages/admin/OrdersManager.tsx', code);
