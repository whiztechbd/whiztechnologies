import fs from 'fs';
let code = fs.readFileSync('src/pages/admin/OrdersManager.tsx', 'utf8');

// Imports
code = code.replace(
  'import { Eye } from \'lucide-react\';',
  'import { Eye, X, Package, CreditCard, MapPin, CheckCircle2 } from \'lucide-react\';\nimport toast from \'react-hot-toast\';'
);

// State
code = code.replace(
  'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');',
  'const [activeTab, setActiveTab] = useState<\'standard\' | \'custom\'>(\'standard\');\n  const [viewingOrder, setViewingOrder] = useState<any>(null);\n  const [loadingDetails, setLoadingDetails] = useState(false);'
);

// Function to view details
code = code.replace(
  '  const updateStatus =',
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

  const updateStatus =`
);

// Update status toast
code = code.replace(
  'alert(\'Failed to update status\');',
  'toast.error(\'Failed to update status\');\n    } else {\n      toast.success(\'Status updated\');'
);
// Wait, I messed up the try/catch replace for updateStatus
