$file = 'src\customer\DashBoard.jsx'
$c = [System.IO.File]::ReadAllText($file)

# 1. Add deleteEnquiryError state after sidebarOpen
$old1 = '  const [sidebarOpen, setSidebarOpen] = useState(false);'
$new1 = "  const [sidebarOpen, setSidebarOpen] = useState(false);`r`n  const [deleteEnquiryError, setDeleteEnquiryError] = useState('');"
$c = $c.Replace($old1, $new1)

# 2. Add deleteEnquiry function before closeSidebar
$old2 = '  const closeSidebar = () => setSidebarOpen(false);'
$new2 = @"
  const deleteEnquiry = async (id) => {
    try {
      setDeleteEnquiryError('');
      const response = await fetch(`$(`$API_URL)/enquiries/$(`$id)`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      if (response.status === 401) { handleUnauthorized(); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to delete enquiry');
      setEnquiries((current) => current.filter((e) => e.id !== id));
    } catch (err) {
      console.error('Delete enquiry error:', err);
      setDeleteEnquiryError(err.message || 'Unable to delete enquiry');
    }
  };

  const closeSidebar = () => setSidebarOpen(false);
"@
$c = $c.Replace($old2, $new2)

# 3. Extend handleConfirmAction
$old3 = '    if (confirmAction.type === "removeFavorite") {
      await removeFavorite(confirmAction.id);
    }

    setConfirmAction(null);
  };'
$new3 = '    if (confirmAction.type === "removeFavorite") {
      await removeFavorite(confirmAction.id);
    }

    if (confirmAction.type === "deleteEnquiry") {
      await deleteEnquiry(confirmAction.id);
    }

    setConfirmAction(null);
  };'
$c = $c.Replace($old3, $new3)

# 4. Add delete button to enquiry card footer
$old4 = '                    <div className="dash-enquiry-card-footer">
                      <span className="dash-enquiry-action-text">View details <LuChevronRight /></span>
                    </div>'
$new4 = '                    <div className="dash-enquiry-card-footer">
                      <span className="dash-enquiry-action-text">View details <LuChevronRight /></span>
                      {["pending", "cancelled"].includes(enquiry.status) && (
                        <button
                          className="dash-enquiry-delete-btn"
                          title="Delete enquiry"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteEnquiryError("");
                            setConfirmAction({ type: "deleteEnquiry", id: enquiry.id, name: enquiry.title });
                          }}
                        >
                          <FaTrashAlt /> Delete
                        </button>
                      )}
                    </div>'
$c = $c.Replace($old4, $new4)

# 5. Update modal heading and body to be context-aware
$old5 = '              <h2>Remove saved pro?</h2>

              <p>
                Are you sure you want to remove <b>{confirmAction.name}</b> from
                your saved professionals?
              </p>

              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>

                <button className="dash-danger-btn" onClick={handleConfirmAction}>
                  Remove
                </button>
              </div>'
$new5 = '              <h2>{confirmAction.type === "deleteEnquiry" ? "Delete enquiry?" : "Remove saved pro?"}</h2>

              <p className="dash-sub">
                {confirmAction.type === "deleteEnquiry"
                  ? <>Are you sure you want to permanently delete <b>{confirmAction.name}</b>? This action cannot be undone.</>
                  : <>Are you sure you want to remove <b>{confirmAction.name}</b> from your saved professionals?</>}
              </p>

              {deleteEnquiryError && (
                <p className="dash-modal-error">{deleteEnquiryError}</p>
              )}

              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => { setConfirmAction(null); setDeleteEnquiryError(""); }}
                >
                  Cancel
                </button>

                <button className="dash-danger-btn" onClick={handleConfirmAction}>
                  {confirmAction.type === "deleteEnquiry" ? "Delete" : "Remove"}
                </button>
              </div>'
$c = $c.Replace($old5, $new5)

[System.IO.File]::WriteAllText($file, $c)
Write-Host "DashBoard.jsx patched successfully"
