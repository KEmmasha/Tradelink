$f = 'src\customer\DashBoard.jsx'
$lines = [IO.File]::ReadAllLines($f)

# Find and remove the first occurrence of the closeSidebar duplicate
# We want to keep only ONE closeSidebar line
$found = $false
$result = [System.Collections.Generic.List[string]]::new()

foreach ($line in $lines) {
    if ($line.TrimEnd() -eq '  const closeSidebar = () => setSidebarOpen(false);') {
        if (-not $found) {
            $result.Add($line)
            $found = $true
        }
        # skip subsequent duplicates
    } else {
        $result.Add($line)
    }
}

[IO.File]::WriteAllLines($f, $result)
Write-Host "Done. closeSidebar duplicates removed."
