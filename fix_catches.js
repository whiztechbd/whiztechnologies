import fs from 'fs';
const files = [
  'src/pages/CheckoutPage.tsx',
  'src/components/HeroSlider.tsx',
  'src/pages/LoginPage.tsx',
  'src/pages/RegisterPage.tsx',
  'src/pages/admin/SettingsManager.tsx',
  'src/pages/admin/BannersManager.tsx',
  'src/pages/HomePage.tsx'
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  
  if (file === 'src/pages/CheckoutPage.tsx') {
    content = content.replace(
      /      \}\);\n  \}, \[setValue\]\);/g,
      `      })\n      .catch(console.error);\n  }, [setValue]);`
    );
  } else if (file === 'src/components/HeroSlider.tsx') {
    content = content.replace(
      /        \}\n      \}\);\n  \}, \[\]\);/g,
      `        }\n      })\n      .catch(console.error);\n  }, []);`
    );
  } else if (file === 'src/pages/LoginPage.tsx') {
    content = content.replace(
      /        setSettings\(data\);\n      \}\);\n  \}, \[\]\);/g,
      `        setSettings(data);\n      })\n      .catch(console.error);\n  }, []);`
    );
  } else if (file === 'src/pages/RegisterPage.tsx') {
    content = content.replace(
      /        setSettings\(data\);\n      \}\);\n  \}, \[\]\);/g,
      `        setSettings(data);\n      })\n      .catch(console.error);\n  }, []);`
    );
  } else if (file === 'src/pages/admin/SettingsManager.tsx') {
    content = content.replace(
      /        setSettings\(data\);\n      \}\);\n  \}, \[\]\);/g,
      `        setSettings(data);\n      })\n      .catch(console.error);\n  }, []);`
    );
  } else if (file === 'src/pages/admin/BannersManager.tsx') {
    content = content.replace(
      /        \}\n      \}\)\n      .catch\(err => console.error\(err\)\);\n  \}, \[\]\);/g,
      `        }\n      })\n      .catch(err => console.error(err));\n  }, []);`
    );
  }
  
  fs.writeFileSync(file, content);
}
