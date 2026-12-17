#!/usr/local/bin/python3.11
# Segundo factor de la VPN de Municipalidad X.
# El usuario escribe su clave del dominio seguida del codigo de 6 digitos.
# Se comprueba: codigo temporal (TOTP), clave en el directorio por LDAPS y pertenencia a GG-Admins-Cluster.
import sys, time, struct, hmac, hashlib, base64, syslog, subprocess, re, os
DC='ldaps://srv-dc.muni.local'; BASE='DC=muni,DC=local'; GRUPO='CN=GG-Admins-Cluster'
def fin(ok,u,m):
    syslog.syslog(syslog.LOG_NOTICE if ok else syslog.LOG_ERR,f'VPN MUNI: usuario {u}: {m}'); sys.exit(0 if ok else 1)
if len(sys.argv)!=5: fin(False,'-','parametros incorrectos')
u,sec,pin,cl=sys.argv[1:]
if not re.fullmatch(r'[A-Za-z0-9._-]{1,64}',u): fin(False,'-','nombre no valido')
s=re.fullmatch(r'SCRV1:([A-Za-z0-9+/=]*):([A-Za-z0-9+/=]*)',cl)
if s: cl=''.join(base64.b64decode(x).decode() for x in s.groups())  # el cliente OpenVPN pide el codigo aparte
m=re.fullmatch(r'(.+)(\d{6})',cl,re.S)
if not m: fin(False,u,'rechazado, falta el codigo temporal')
clave,cod=m.groups(); k=base64.b32decode(sec.upper()); t=int(time.time()/30); ok=False
for i in (-1,0,1):
    h=hmac.new(k,struct.pack('>q',t+i),hashlib.sha1).digest(); o=h[-1]&15
    if hmac.compare_digest('%06d'%((struct.unpack('>L',h[o:o+4])[0]&0x7fffffff)%1000000),cod): ok=True
if not ok: fin(False,u,'rechazado, codigo temporal incorrecto')
f=f'/tmp/.otp{os.getpid()}'
fd=os.open(f,os.O_CREAT|os.O_WRONLY|os.O_EXCL,0o600); os.write(fd,clave.encode()); os.close(fd)
try:
    r=subprocess.run(['/usr/local/bin/ldapsearch','-x','-LLL','-o','ldif-wrap=no','-o','nettimeout=5','-H',DC,'-D',f'{u}@muni.local','-y',f,'-b',BASE,f'(sAMAccountName={u})','memberOf'],capture_output=True,text=True,timeout=12,env={'LDAPTLS_CACERT':'/usr/local/etc/ca_muni.pem','LDAPTLS_REQCERT':'demand'})
except Exception as e: fin(False,u,'sin respuesta del directorio')
finally: os.unlink(f)
if r.returncode: fin(False,u,'rechazado, clave del dominio incorrecta o directorio no disponible ('+str(r.returncode)+')')
if GRUPO not in r.stdout: fin(False,u,'rechazado, no pertenece a GG-Admins-Cluster')
fin(True,u,'acceso aceptado con clave y codigo')
