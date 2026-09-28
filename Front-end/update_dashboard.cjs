const fs = require('fs');
const path = 'c:/Users/LENOVO/Desktop/Internship/Trade-Link/Front-end/src/customer/DashBoard.jsx';
let c = fs.readFileSync(path, 'utf8');

// ── 1. ADD deleteEnquiryError state ──────────────────────────────────────────
c = c.replace(
  /const \[sidebarOpen, setSidebarOpen\] = useState\(false\);/,
  `const [sidebarOpen, setSidebarOpen] = useState(false);\n  const [deleteEnquiryError, setDeleteEnquiryError] = useState("");`
);

// ── 2. ADD deleteEnquiry function (before closeSidebar) ──────────────────────
c = c.replace(
  /const closeSidebar = \(\) => setSidebarOpen\(false\);/,
  `const deleteEnquiry = async (id) => {
    try {
      setDeleteEnquiryError("");
      const response = await fetch(\`\${API_URL}/enquiries/\${id}\`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete enquiry");
      }

      setEnquiries((current) => current.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Delete enquiry error:", err);
      setDeleteEnquiryError(err.message || "Unable to delete enquiry");
    }
  };

  const closeSidebar = () => setSidebarOpen(false);`
);

// ── 3. UPDATE handleConfirmAction to handle deleteEnquiry type ───────────────
c = c.replace(
  /const handleConfirmAction = async \(\) => \{\s*if \(!confirmAction\) return;\s*if \(confirmAction\.type === "removeFavorite"\) \{\s*await removeFavorite\(confirmAction\.id\);\s*\}\s*setConfirmAction\(null\);\s*\};/,
  `const handleConfirmAction = async () => {
    if (!confirmAction) return;

    if (confirmAction.type === "removeFavorite") {
      await removeFavorite(confirmAction.id);
    }

    if (confirmAction.type === "deleteEnquiry") {
      await deleteEnquiry(confirmAction.id);
    }

    setConfirmAction(null);
  };`
);

// ── 4. UPDATE enquiry card footer to include Delete button ───────────────────
// Only for pending/cancelled enquiries — we add the button via the card render
c = c.replace(
  /<div className="dash-enquiry-card-footer">\s*<span className="dash-enquiry-action-text">View details <LuChevronRight \/><\/span>\s*<\/div>/g,
  `<div className="dash-enquiry-card-footer">
                      <span className="dash-enquiry-action-text">View details <LuChevronRight /></span>
                      {["pending", "cancelled"].includes(enquiry.status) && (
                        <button
                          className="dash-enquiry-delete-btn"
                          title="Delete enquiry"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteEnquiryError("");
                            setConfirmAction({
                              type: "deleteEnquiry",
                              id: enquiry.id,
                              name: enquiry.title,
                            });
                          }}
                        >
                          <FaTrashAlt /> Delete
                        </button>
                      )}
                    </div>`
);

// ── 5. UPDATE confirm modal to show correct message for deleteEnquiry ─────────
c = c.replace(
  /<h2>Remove saved pro\?<\/h2>\s*\n\s*<p className="dash-sub">\s*Are you sure you want to remove <strong>\{confirmAction\.name\}<\/strong> from your saved professionals\? You can save them again at any time\.\s*<\/p>\s*\n\s*<div className="dash-modal-actions">\s*\n\s*<button\s*\n\s*className="dash-btn-cancel"\s*\n\s*onClick=\{\(\) => setConfirmAction\(null\)\}\s*\n\s*>\s*\n\s*Cancel\s*\n\s*<\/button>\s*\n\s*<button\s*\n\s*className="dash-btn-confirm-delete"\s*\n\s*onClick=\{handleConfirmAction\}\s*\n\s*>\s*\n\s*Remove\s*\n\s*<\/button>\s*\n\s*<\/div>/,
  `<h2>{confirmAction.type === "deleteEnquiry" ? "Delete enquiry?" : "Remove saved pro?"}</h2>

              <p className="dash-sub">
                {confirmAction.type === "deleteEnquiry"
                  ? <>Are you sure you want to permanently delete <strong>{confirmAction.name}</strong>? This cannot be undone.</>
                  : <>Are you sure you want to remove <strong>{confirmAction.name}</strong> from your saved professionals? You can save them again at any time.</>
                }
              </p>

              {deleteEnquiryError && (
                <p className="dash-modal-error">{deleteEnquiryError}</p>
              )}

              <div className="dash-modal-actions">

                <button
                  className="dash-btn-cancel"
                  onClick={() => { setConfirmAction(null); setDeleteEnquiryError(""); }}
                >
                  Cancel
                </button>

                <button
                  className="dash-btn-confirm-delete"
                  onClick={handleConfirmAction}
                >
                  {confirmAction.type === "deleteEnquiry" ? "Delete" : "Remove"}
                </button>

              </div>`
);

fs.writeFileSync(path, c);
console.log('DashBoard.jsx updated successfully');
