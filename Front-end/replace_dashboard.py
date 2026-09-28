import os
import re

files = [
    r"src\customer\DashBoard.jsx",
    r"src\pro\DashBoard.jsx",
    r"src\admin\Dashboard.jsx"
]

prefixes = {
    r"src\customer\DashBoard.jsx": "cd-",
    r"src\pro\DashBoard.jsx": "pd-",
    r"src\admin\Dashboard.jsx": "ad-"
}

for file_path in files:
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    prefix = prefixes[file_path]
    
    new_content = re.sub(rf'\b{prefix}', 'dash-', content)
    
    if 'import "../pages/Dashboard.css"' not in new_content:
        imports = re.findall(r'^import.*$', new_content, re.MULTILINE)
        if imports:
            last_import = imports[-1]
            new_content = new_content.replace(last_import, last_import + '\nimport "../pages/Dashboard.css";', 1)
        else:
            new_content = 'import "../pages/Dashboard.css";\n' + new_content
            
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(new_content)

print("Replacement complete.")
