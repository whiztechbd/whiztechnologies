import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/OrdersManager.tsx', 'utf8');

// 1. Add missing imports
if (!code.includes('import toast')) {
  code = code.replace(
    'import { Eye } from \'lucide-react\';',
    'import { Eye, X, Package, CreditCard, MapPin, CheckCircle2 } from \'lucide-react\';\nimport toast from \'react-hot-toast\';'
  );
}

// 2. Add missing state
if (!code.includes('setViewingOrder')) {
  code = code.replace(
    'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');',
    'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');\n  const [viewingOrder, setViewingOrder] = useState<any>(null);\n  const [loadingDetails, setLoadingDetails] = useState(false);'
  );
}

// 3. Add viewOrderDetails method
if (!code.includes('viewOrderDetails =')) {
  code = code.replace(
    '  const updateStatus = async',
    `  const viewOrderDetails = async (id: number) => {
    try {
      setLoadingDetails(true);
      const res = await fetch(\`/api/orders/\${id}\`, { headers: { 'Authorization': \`Bearer \${token}\` } });
      const data = await res.json();
      setViewingOrder(data);
    } catch (error) {
      toast.error('Failed to load details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const updateStatus = async`
  );
}

fs.writeFileSync('src/pages/admin/OrdersManager.tsx', code);
