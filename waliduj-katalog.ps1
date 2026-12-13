param([string]$Plik = '.\Dane\katalog.csv')

$katalog = @(Import-Csv $Plik)
$bledy = @()

# 1. Minimum 6 produktow (wymog projektu)
if ($katalog.Count -lt 6) {
    $bledy += "Za malo produktow: $($katalog.Count) (wymagane min. 6)"
}

# 2. Slugi musza byc unikalne
$duplikaty = $katalog | Group-Object slug | Where-Object { $_.Count -gt 1 }
foreach ($d in $duplikaty) { $bledy += "Powtorzony slug: $($d.Name)" }

# 3. Kontrole kazdego produktu osobno
foreach ($p in $katalog) {
    foreach ($pole in $p.PSObject.Properties) {
        if ([string]::IsNullOrWhiteSpace($pole.Value)) {
            $bledy += "Puste pole '$($pole.Name)' w produkcie '$($p.slug)'"
        }
    }
    if ($p.slug -cnotmatch '^[a-z0-9-]+$') {
        $bledy += "Zly slug (tylko male litery, cyfry, myslniki): '$($p.slug)'"
    }
    $cena = 0
    if (-not [int]::TryParse($p.cena_grosze, [ref]$cena) -or $cena -le 0) {
        $bledy += "Zla cena w '$($p.slug)': '$($p.cena_grosze)' (ma byc liczba calkowita > 0)"
    }
    if ($p.aktywny -cnotin 'true', 'false') {
        $bledy += "Pole 'aktywny' w '$($p.slug)' ma byc true lub false, a jest: '$($p.aktywny)'"
    }
}

# 4. Produkt za 10 zl (1000 groszy), potrzebny do testu koszyka
if (-not ($katalog | Where-Object { $_.cena_grosze -eq '1000' })) {
    $bledy += "Brak produktu za 1000 groszy (10 zl)"
}

if ($bledy.Count -gt 0) {
    foreach ($b in $bledy) { Write-Host "BLAD: $b" -ForegroundColor Red }
    exit 1
}

Write-Host "OK: katalog ma $($katalog.Count) produktow i przeszedl wszystkie kontrole" -ForegroundColor Green