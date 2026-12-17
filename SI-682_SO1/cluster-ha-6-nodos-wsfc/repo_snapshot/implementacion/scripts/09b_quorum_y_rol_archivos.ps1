. C:\ops\lib.ps1
Invoke-Command -VMName NODO1 -Credential $CD {
 Get-CimInstance -Namespace root/mscluster MSCluster_Resource -Filter "Type='Physical Disk'" | % {
  $r=$_; $v=($r | Get-CimAssociatedInstance -ResultClassName MSCluster_Disk | Get-CimAssociatedInstance -ResultClassName MSCluster_DiskPartition | ? VolumeLabel).VolumeLabel
  if($v -and $r.Name -ne "Disco $v"){ (Get-ClusterResource $r.Name).Name="Disco $v" } }
 Set-ClusterQuorum -NodeAndDiskMajority 'Disco Testigo' | ft QuorumResource -auto
 Add-ClusterFileServerRole -Name ARCHIVOS -Storage 'Disco Archivos' -StaticAddress 172.30.10.21 | ft Name,OwnerNode,State -auto
 Set-ClusterOwnerNode -Group ARCHIVOS -Owners NODO1,NODO2,NODO3
 Get-ClusterResource | ft Name,State,OwnerGroup,OwnerNode -auto
 Get-ClusterGroup | ft Name,OwnerNode,State -auto
 Get-ClusterNode | ft Name,State,DynamicWeight; (Get-Cluster).WitnessDynamicWeight }
