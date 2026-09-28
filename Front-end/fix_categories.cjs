const fs = require('fs');

let content = fs.readFileSync('src/admin/Dashboard.jsx', 'utf8');

// Replace the entire Category card render block
const oldCategoryCardRegex = /<div className="dash-category-card" key=\{cat\._id\}>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*\)\s*\}\s*<\/div>/;

// We need to carefully replace the mapping of categories
const regexToFindMap = /\{categories\.map\(\(cat\) => \([\s\S]*?<div className="dash-category-actions">[\s\S]*?<\/div>\s*<\/div>\s*\)\)\}/;

const newCategoryCard = `{categories.map((cat) => (
                  <div className="dash-category-card" key={cat._id}>
                    <div className="dash-category-header">
                      <div className="dash-category-icon-wrapper">
                        <LuGem />
                      </div>
                      <span className={\`dash-category-status \${cat.isActive ? 'active' : 'inactive'}\`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <div className="dash-category-content">
                      <h3>{cat.name}</h3>
                      <p className="dash-muted">
                        {cat.description || "No description provided."}
                      </p>
                    </div>

                    <div className="dash-category-actions">
                      <button
                        className="dash-btn-edit"
                        onClick={() =>
                          setModal({ type: "editCategory", category: cat })
                        }
                      >
                        <LuPencil /> Edit
                      </button>
                      
                      <button 
                        className="dash-link-btn" 
                        onClick={() => viewCategoryPros(cat)}
                      >
                        <LuEye /> Pros
                      </button>
                      
                      <button
                        className={cat.isActive ? "dash-btn-warning" : "dash-btn-approve"}
                        onClick={() => toggleCategoryActive(cat)}
                      >
                        {cat.isActive ? <><LuPower /> Pause</> : <><LuCheck /> Active</>}
                      </button>
                    </div>
                  </div>
                ))}`;

content = content.replace(regexToFindMap, newCategoryCard);

fs.writeFileSync('src/admin/Dashboard.jsx', content);
console.log('Category cards updated successfully.');
