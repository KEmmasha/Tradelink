$file = 'src\customer\DashBoard.jsx'
$c = [System.IO.File]::ReadAllText($file)

# Patch handleConfirmAction
$old = "    if (confirmAction.type === `"removeFavorite`") {`r`n      await removeFavorite(confirmAction.id);`r`n    }`r`n`r`n    setConfirmAction(null);`r`n  };"
$new = "    if (confirmAction.type === `"removeFavorite`") {`r`n      await removeFavorite(confirmAction.id);`r`n    }`r`n`r`n    if (confirmAction.type === `"deleteEnquiry`") {`r`n      await deleteEnquiry(confirmAction.id);`r`n    }`r`n`r`n    setConfirmAction(null);`r`n  };"
$c = $c.Replace($old, $new)

# Patch modal heading and body
$old2 = "              <h2>Remove saved pro?</h2>`r`n`r`n              <p>`r`n                Are you sure you want to remove <b>{confirmAction.name}</b> from`r`n                your saved professionals?`r`n              </p>`r`n`r`n              <div className=`"dash-modal-actions`">`r`n                <button`r`n                  className=`"dash-btn-outline`"`r`n                  onClick={() => setConfirmAction(null)}`r`n                >`r`n                  Cancel`r`n                </button>`r`n`r`n                <button className=`"dash-danger-btn`" onClick={handleConfirmAction}>`r`n                  Remove`r`n                </button>`r`n              </div>"
$new2 = "              <h2>{confirmAction.type === `"deleteEnquiry`" ? `"Delete enquiry?`" : `"Remove saved pro?`"}</h2>`r`n`r`n              <p className=`"dash-sub`">`r`n                {confirmAction.type === `"deleteEnquiry`"`r`n                  ? <>`r`n                      Are you sure you want to permanently delete <b>{confirmAction.name}</b>?`r`n                      This cannot be undone.`r`n                    </>`r`n                  : <>`r`n                      Are you sure you want to remove <b>{confirmAction.name}</b> from your saved professionals?`r`n                    </>}`r`n              </p>`r`n`r`n              {deleteEnquiryError && (<p className=`"dash-modal-error`">{deleteEnquiryError}</p>)}`r`n`r`n              <div className=`"dash-modal-actions`">`r`n                <button`r`n                  className=`"dash-btn-outline`"`r`n                  onClick={() => { setConfirmAction(null); setDeleteEnquiryError(''); }}`r`n                >`r`n                  Cancel`r`n                </button>`r`n`r`n                <button className=`"dash-danger-btn`" onClick={handleConfirmAction}>`r`n                  {confirmAction.type === `"deleteEnquiry`" ? `"Delete`" : `"Remove`"}`r`n                </button>`r`n              </div>"
$c = $c.Replace($old2, $new2)

[System.IO.File]::WriteAllText($file, $c)
Write-Host "Patch 2 applied"
