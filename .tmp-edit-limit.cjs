const fs = require('fs');
const p = 'admin/src/pages/settings/HomeContentSettings.jsx';
let s = fs.readFileSync(p, 'utf8');
const before = s;
s = s.replace(
  "{ key: 'featuredProducts', label: 'Sản phẩm nổi bật', defaultLimit: 8 }",
  "{ key: 'featuredProducts', label: 'Sản phẩm nổi bật', defaultLimit: 50 }"
);
if (s === before) {
  console.log('NO MATCH');
} else {
  fs.writeFileSync(p, s);
  console.log('OK');
}
