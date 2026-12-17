. C:\ops\lib.ps1
$env:JAVA_HOME=(dir V:\HERR\jdk -Directory|select -First 1).FullName; md C:\Pruebas -Force|out-null; $m=Get-Date -f yyyyMMdd_HHmmss; $r="C:\Pruebas\p14_$m.jtl"
$cpu=Start-Job { param($f) while(1){ $l=Get-VM NODO* | % { "$(Get-Date -f s),$($_.Name),$($_.CPUUsage)" }; Add-Content $f $l; sleep 5 } } -ArgumentList "C:\Pruebas\p14_cpu_$m.csv"
$u=ConvertTo-SecureString (gc C:\ops\clave_usuarios.txt -Raw) -AsPlainText -Force; $cu=New-Object pscredential('MUNI\carlos.mamani',$u)
$j=Invoke-Command -VMName CLIENTE01 -Credential $cu -AsJob { sleep 40; 1..5 | % { $t=[Diagnostics.Stopwatch]::StartNew(); [IO.File]::Copy('\\ARCHIVOS\RENTAS\prueba_10MB.bin',"$env:TEMP\p.bin",$true); "archivo 10 MB, lectura $_ : $([math]::Round($t.Elapsed.TotalSeconds,2)) s"; sleep 3 } }
$jar=(dir V:\HERR\jmeter\*\bin\ApacheJMeter.jar).FullName; Push-Location C:\ops
& "$env:JAVA_HOME\bin\java.exe" -Xmx768m -jar $jar -n -t C:\ops\P14_carga_50_usuarios.jmx -l $r -j C:\Pruebas\p14_$m.log 2>$null | sls 'summary =|Err:|end of run' | select -Last 4 | % Line; Pop-Location
Stop-Job $cpu
Import-Csv $r | group label | % { $e=@($_.Group.elapsed | % {[int]$_} | sort); "{0}: {1} peticiones, errores {2}, promedio {3:N0} ms, p95 {4} ms, maximo {5} ms" -f $_.Name,$e.Count,@($_.Group|? success -ne 'true').Count,($e|measure -Average).Average,$e[[int]($e.Count*.95)-1],$e[-1] }
$j | Wait-Job -Timeout 60 | Receive-Job
Import-Csv "C:\Pruebas\p14_cpu_$m.csv" -Header h,n,c | group n | % { "$($_.Name) CPU promedio $([int]($_.Group.c|measure -Average).Average) %, maximo $(($_.Group.c|%{[int]$_}|measure -Maximum).Maximum) %" }
