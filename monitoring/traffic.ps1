# Génère du trafic en continu. Arrêt : Ctrl+C
$base = 'http://localhost:3000/api/items'
while ($true) {
    try {
        $item = Invoke-RestMethod -Method Post -Uri $base -ContentType 'application/json' -Body '{"name":"test"}'
        Invoke-RestMethod -Method Put -Uri "$base/$($item.id)" -ContentType 'application/json' -Body '{"name":"test","completed":true}' | Out-Null
        Invoke-RestMethod -Uri $base | Out-Null
        Invoke-RestMethod -Method Delete -Uri "$base/$($item.id)" | Out-Null
        Write-Host 'ok'
    } catch { Write-Host 'erreur' }
    Start-Sleep -Milliseconds 500
}
