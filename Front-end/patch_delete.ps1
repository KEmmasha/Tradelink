$file = 'src\customer\DashBoard.jsx'
$c = [System.IO.File]::ReadAllText($file)

# Step 1: Remove both broken deleteEnquiry copies (lines ~513-554)
# They both appear between navItems end and closeSidebar

# Remove the first copy (single-quoted style, no blank lines between statements)
$dup1 = "  const deleteEnquiry = async (id) => {`n    try {`n      setDeleteEnquiryError('');`n      const response = await fetch(`$`{API_URL}/enquiries/`$`{id}`, {`n        method: 'DELETE',`n        headers: getHeaders(),`n      });`n      if (response.status === 401) { handleUnauthorized(); return; }`n      const result = await response.json();`n      if (!response.ok) throw new Error(result.message || 'Unable to delete enquiry');`n      setEnquiries((current) => current.filter((e) => e.id !== id));`n    } catch (err) {`n      console.error('Delete enquiry error:', err);`n      setDeleteEnquiryError(err.message || 'Unable to delete enquiry');`n    }`n  };`n`n"
$c = $c.Replace($dup1, '')

# Remove the second copy (double-quoted style, with blank lines)
$dup2 = "  const deleteEnquiry = async (id) => {`n    try {`n      setDeleteEnquiryError(`"`");`n      const response = await fetch(`$`{API_URL}/enquiries/`$`{id}`, {`n        method: `"DELETE`",`n        headers: getHeaders(),`n      });`n`n      if (response.status === 401) {`n        handleUnauthorized();`n        return;`n      }`n`n      const result = await response.json();`n`n      if (!response.ok) {`n        throw new Error(result.message || `"Unable to delete enquiry`");`n      }`n`n      setEnquiries((current) => current.filter((e) => e.id !== id));`n    } catch (err) {`n      console.error(`"Delete enquiry error:`", err);`n      setDeleteEnquiryError(err.message || `"Unable to delete enquiry`");`n    }`n  };`n`n"
$c = $c.Replace($dup2, '')

# Step 2: Insert the clean deleteEnquiry before handleConfirmAction
$insertBefore = "  const handleConfirmAction = async () =>"
$cleanFn = "  const deleteEnquiry = async (id) => {`r`n    try {`r`n      setDeleteEnquiryError(`"`");`r`n      const response = await fetch(`$`{API_URL}/enquiries/`$`{id}`, {`r`n        method: `"DELETE`",`r`n        headers: getHeaders(),`r`n      });`r`n`r`n      if (response.status === 401) {`r`n        handleUnauthorized();`r`n        return;`r`n      }`r`n`r`n      const result = await response.json();`r`n`r`n      if (!response.ok) {`r`n        throw new Error(result.message || `"Unable to delete enquiry`");`r`n      }`r`n`r`n      setEnquiries((current) => current.filter((e) => e.id !== id));`r`n    } catch (err) {`r`n      console.error(`"Delete enquiry error:`", err);`r`n      setDeleteEnquiryError(err.message || `"Unable to delete enquiry`");`r`n    }`r`n  };`r`n`r`n  const handleConfirmAction = async () =>"
$c = $c.Replace($insertBefore, $cleanFn)

[System.IO.File]::WriteAllText($file, $c)
Write-Host "Patch complete"
