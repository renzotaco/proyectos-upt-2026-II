# Crea el disco base de Windows Server 2022 (Core) a partir de la ISO
param($Iso='V:\ISO\ws2022.iso',$Idx=1,$Out='V:\BASE\ws2022core.vhdx',$GB=60,[string[]]$Feat=@())
$ErrorActionPreference='Stop'
if(Test-Path $Out){ 'ya existe'; return }
$tmp="$Out.tmp.vhdx"
Get-VHD $tmp -EA SilentlyContinue | ? Attached | Dismount-VHD
Remove-Item $tmp -Force -EA SilentlyContinue
$m=(Mount-DiskImage $Iso -PassThru | Get-Volume).DriveLetter
$wim="${m}:\sources\install.wim"
Get-WindowsImage -ImagePath $wim | Select ImageIndex,ImageName | ft -auto | Out-String
$d=New-VHD $tmp -SizeBytes ($GB*1GB) -Dynamic | Mount-VHD -Passthru | Initialize-Disk -PartitionStyle GPT -PassThru
$e=New-Partition -DiskNumber $d.Number -Size 200MB -GptType '{c12a7328-f81f-11d2-ba4b-00a0c93ec93b}' -AssignDriveLetter
$null=Format-Volume -Partition $e -FileSystem FAT32 -Confirm:$false
$w=New-Partition -DiskNumber $d.Number -UseMaximumSize -AssignDriveLetter
$null=Format-Volume -Partition $w -FileSystem NTFS -NewFileSystemLabel Windows -Confirm:$false
"$(Get-Date -f T) expandiendo"
$null=Expand-WindowsImage -ImagePath $wim -Index $Idx -ApplyPath "$($w.DriveLetter):\"
& "$($w.DriveLetter):\Windows\System32\bcdboot.exe" "$($w.DriveLetter):\Windows" /s "$($e.DriveLetter):" /f UEFI
if(!(Test-Path "$($e.DriveLetter):\EFI\Microsoft\Boot\BCD")){ throw "sin arranque" }
Dismount-VHD $tmp
if($Feat){ "$(Get-Date -f T) caracteristicas"; $r=Install-WindowsFeature -Vhd $tmp -Name $Feat -IncludeManagementTools; $r.Success; $r.FeatureResult.Name -join ',' }
Dismount-DiskImage $Iso | Out-Null
Move-Item $tmp $Out; Set-ItemProperty $Out IsReadOnly $true
"$(Get-Date -f T) listo $([math]::Round((gi $Out).Length/1GB,1)) GB"
