param(
    [string]$Plik = '.\Dane\katalog.csv',
    [string]$Wyjscie = '.\Supabase\seed.sql'
)

# Najpierw walidacja katalogu
$LASTEXITCODE = 0
& .\waliduj-katalog.ps1 -Plik $Plik
if ($LASTEXITCODE -ne 0) {
    Write-Host "Katalog jest niepoprawny. Plik SQL nie zostal wygenerowany." -ForegroundColor Red
    exit 1
}

$katalog = Import-Csv $Plik

$linie = foreach ($p in $katalog) {
    # w SQL apostrof w tekscie podwaja sie: ' -> ''
    $nazwa = $p.nazwa -replace "'", "''"
    $kat   = $p.kategoria -replace "'", "''"
    $opis  = $p.opis -replace "'", "''"
    "insert into public.products (slug, name, category, description, price_cents, active) values ('$($p.slug)', '$nazwa', '$kat', '$opis', $($p.cena_grosze), $($p.aktywny));"
}

Set-Content -Path $Wyjscie -Value $linie -Encoding UTF8
Write-Host "Zapisano $(@($linie).Count) polecen insert do $Wyjscie" -ForegroundColor Green