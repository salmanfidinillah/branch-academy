$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$job = ConvertFrom-Json -InputObject $env:BRANCH_LAB_JOB
Remove-Item Env:BRANCH_LAB_JOB

switch ($job.kind) {
    'location' { (Get-Location).Path }
    'list' { Get-ChildItem -LiteralPath . -File -Name }
    'read' { Get-Content -LiteralPath $job.file -Encoding utf8 }
    'git' {
        $git = Get-Command git -CommandType Application | Select-Object -First 1
        $gitArgs = @($job.args)
        & $git.Source @gitArgs
        exit $LASTEXITCODE
    }
    default { throw 'Jenis perintah lab tidak dikenal.' }
}
