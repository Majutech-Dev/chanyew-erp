# UAT deployment – chanyewleather.majutech.com.sg

How to run the `uat` branch on the AWS EC2 server (Ubuntu 24.04, Singapore) behind nginx with HTTPS. `main` is kept for a future live environment.

| Item | Value |
|---|---|
| Server | EC2 t3.small, ap-southeast-1, Elastic IP `3.1.198.0`, SSH user `ubuntu`, key pair `CYL-UAT` |
| Repository | `git@github.com:Majutech-Dev/chanyew-erp.git`, branch `uat` |
| App | `/opt/chanyew-erp`, runs as Linux user `chanyew`, service `chanyew-erp`, port 3120 (internal only) |
| Data | `/var/lib/chanyew-erp` (db.json, backups, uploaded photos) – outside the code folder |

> **Sign-in (from v0.8.0, 14 Dec 2026).** The app has its own sign-in: `weiwen` (Super Admin, all branches), `superadmin` (Super Admin testing account that can switch user), `sgadmin` / `kladmin` / `bkkadmin` (branch admins) and `sg1–6`, `kl1–6`, `bkk1–6` (branch users). Accounts start with the password set for them in `INITIAL_PASSWORDS` in `.env` (step 5), **otherwise with `password`** – anyone who knows such a username can sign in until that user changes it (🔑 at the top right). `superadmin` sees every branch and can act as anyone. **Before real client data is loaded, no account may be left on `password`** – see "Replacing the default passwords" in step 5. The nginx site password from earlier versions is no longer used (step 7).

## 1. Server and firewall (AWS console) – done

- t3.small, Ubuntu 24.04 (x86), 20 GiB gp3 encrypted, Elastic IP `3.1.198.0` associated.
- **Security group:** 22 (SSH) from the office IP only; 80 and 443 from anywhere. Port 3120 stays closed – nginx passes traffic to the app internally.

## 2. DNS

`chanyewleather.majutech.com.sg` must have **one** A record: `3.1.198.0`. Remove any other A record for `chanyew` (until 12 Nov 2026 UAT used `chanyew.majutech.com.sg`, which kept being reset to an older DigitalOcean server, `157.245.194.93`; UAT moved to this name). Check before step 8 – only `3.1.198.0` should come back:

```bash
nslookup chanyewleather.majutech.com.sg 8.8.8.8
```

## 3. Connect and install software

From the folder holding `CYL-UAT.pem`:

```bash
ssh -i CYL-UAT.pem ubuntu@3.1.198.0
```

On the server:

```bash
sudo apt-get update && sudo apt-get -y upgrade && curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash - && sudo apt-get install -y nodejs nginx git apache2-utils certbot python3-certbot-nginx && node -v
```

## 4. Read-only access to the private repo (deploy key)

```bash
sudo useradd --system --create-home --shell /bin/bash chanyew && sudo -u chanyew ssh-keygen -t ed25519 -N "" -C "chanyew-uat" -f /home/chanyew/.ssh/id_ed25519 && sudo cat /home/chanyew/.ssh/id_ed25519.pub
```

Copy the printed line into GitHub: **Majutech-Dev/chanyew-erp → Settings → Deploy keys → Add deploy key**, title `UAT server`, "Allow write access" **unticked**. Then clone the `uat` branch:

```bash
sudo mkdir -p /opt/chanyew-erp /var/lib/chanyew-erp && sudo chown chanyew:chanyew /opt/chanyew-erp /var/lib/chanyew-erp && sudo -u chanyew ssh -o StrictHostKeyChecking=accept-new -T git@github.com; sudo -u chanyew git clone -b uat git@github.com:Majutech-Dev/chanyew-erp.git /opt/chanyew-erp
```

(The `ssh -T` line prints "successfully authenticated … does not provide shell access" – that is expected.)

## 5. App settings

```bash
sudo -u chanyew tee /opt/chanyew-erp/.env > /dev/null <<'EOF'
PORT=3120
CRM_DATA_DIR=/var/lib/chanyew-erp
EMAIL_TRANSPORT=demo-sink
INITIAL_PASSWORDS=weiwen=<password>,sgadmin=<password>,kladmin=<password>,bkkadmin=<password>
EOF
```

`.env` is excluded from git, so `git pull` never overwrites it. `INITIAL_PASSWORDS` gives accounts their own starting password (username=password, comma-separated, no spaces); the values are given to you separately, never written in git or this file. On a server set up before v0.9.0, add the line with `sudo -u chanyew nano /opt/chanyew-erp/.env` and restart (step 9): accounts still on the default password move to theirs; passwords users have changed are kept. Demo data is created on first start.

**Replacing the default passwords (before loading real client data).** Gives every account still on `password` its own random one, adds them to `INITIAL_PASSWORDS` and restarts the app, which signs everyone out. Passwords already set in `.env` or changed by the user are kept.

```bash
cd /opt/chanyew-erp && (umask 077; sudo -u chanyew node -e 'const fs=require("fs"),c=require("crypto"),[,app,data]=process.argv,a=require(app+"/server/auth.js"),E=app+"/.env",k="abcdefghjkmnpqrstuvwxyz23456789",r=()=>Array.from({length:14},(_,i)=>i%5==4?"-":k[c.randomInt(k.length)]).join(""),L=fs.readFileSync(E,"utf8").trimEnd().split(/\r?\n/),P=/^\s*INITIAL_PASSWORDS\s*=/,old=(L.find(l=>P.test(l))||"").replace(P,""),m=new Map(old.split(",").filter(x=>x.indexOf("=")>0).map(x=>[x.slice(0,x.indexOf("=")).trim().toLowerCase(),x.slice(x.indexOf("=")+1).trim()]));for(const u of JSON.parse(fs.readFileSync(data+"/db.json","utf8")).users)if(a.verifyPassword("password",u.passwordHash)){const p=r();m.set(u.username,p);console.log(u.username+"  "+p)}fs.writeFileSync(E,L.filter(l=>!P.test(l)).concat("INITIAL_PASSWORDS="+[...m].map(x=>x.join("=")).join(",")).join("\n")+"\n")' /opt/chanyew-erp /var/lib/chanyew-erp >> ~/cy-passwords.txt) && sudo chmod 600 /opt/chanyew-erp/.env && sudo systemctl restart chanyew-erp && sleep 8 && wc -l ~/cy-passwords.txt
```

Then check – expect `none`:

```bash
cd /opt/chanyew-erp && sudo -u chanyew node -e 'const a=require("/opt/chanyew-erp/server/auth.js"),u=JSON.parse(require("fs").readFileSync("/var/lib/chanyew-erp/db.json","utf8")).users.filter(x=>a.verifyPassword("password",x.passwordHash));console.log("Still on the default password:",u.map(x=>x.username).join(", ")||"none")'
```

The new passwords are in `~/cy-passwords.txt`, readable by `ubuntu` only. Move them to the password manager, give each tester theirs privately, then delete the file with `shred -u ~/cy-passwords.txt`. An account created later in **Set-up → Users** starts on `password` again, so run this again after adding users.

## 6. Keep the app running (systemd)

```bash
sudo tee /etc/systemd/system/chanyew-erp.service > /dev/null <<'EOF'
[Unit]
Description=Chan Yew ERP (UAT)
After=network.target

[Service]
User=chanyew
WorkingDirectory=/opt/chanyew-erp
ExecStart=/usr/bin/node server/server.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now chanyew-erp && sleep 2 && curl -sI http://127.0.0.1:3120 | head -1
```

Expect `HTTP/1.1 200 OK`. Logs: `sudo journalctl -u chanyew-erp -n 50`.

## 7. Subdomain (nginx)

The app asks for a username and password itself, so nginx only passes traffic on – no `auth_basic` site password.

```bash
sudo tee /etc/nginx/sites-available/chanyew-erp > /dev/null <<'EOF'
server {
    listen 80;
    server_name chanyewleather.majutech.com.sg;
    client_max_body_size 10m;            # photos up to 5 MB are sent base64-encoded

    location / {
        proxy_pass http://127.0.0.1:3120;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/chanyew-erp /etc/nginx/sites-enabled/ && sudo rm -f /etc/nginx/sites-enabled/default && sudo nginx -t && sudo systemctl reload nginx
```

**Removing the old site password (servers set up before v0.8.0).** Certbot (step 8) has already edited this file, so do not overwrite it – delete only the `auth_basic` lines:

```bash
sudo sed -i '/auth_basic/d' /etc/nginx/sites-available/chanyew-erp && sudo nginx -t && sudo systemctl reload nginx && sudo rm -f /etc/nginx/.chanyew-htpasswd
```

`X-Forwarded-Proto` must stay: the app marks the sign-in cookie Secure when it sees HTTPS.

## 8. HTTPS (Let's Encrypt, renews automatically)

Only after step 2 shows a single record:

```bash
sudo certbot --nginx -d chanyewleather.majutech.com.sg --redirect --agree-tos -m <admin email> --no-eff-email
```

The site is then at https://chanyewleather.majutech.com.sg and shows the sign-in screen. Testers start with **Test guide** in the top bar.

## 9. Updating after a push to `uat`

```bash
sudo -u chanyew git -C /opt/chanyew-erp pull --ff-only && sudo systemctl restart chanyew-erp
```

A restart signs everyone out (sessions are kept in memory). The first start of v0.8.0 or later replaces the old demo users with the 23 accounts above (and later versions add any account that is missing) – `sudo journalctl -u chanyew-erp -n 5` shows "User accounts updated: …"; business records are kept.

## 10. Data

- **Back up:** `sudo tar czf ~/chanyew-data-$(date +%F).tgz -C /var/lib chanyew-erp`
- **Reset to fresh demo data** (backs up `db.json` first). This also resets every account to its initial password:

```bash
sudo systemctl stop chanyew-erp && sudo -u chanyew bash -c 'cd /opt/chanyew-erp && npm run seed' && sudo systemctl start chanyew-erp
```

## 11. Load the client's data (Access export)

The export file holds real customer data: copy it straight to the server, **never through git**. The import resets every account to its initial password – make sure users change it again afterwards.

On your PC (PowerShell), with the key in `%USERPROFILE%\.ssh`:

```bash
scp -i "$env:USERPROFILE\.ssh\CYL-UAT.pem" "<path>\kl-access-export-2025-10-01.json" ubuntu@3.1.198.0:/tmp/kl.json
```

On the server – replaces all data with the imported branch only (current data is backed up first) and deletes the upload:

```bash
sudo -u chanyew git -C /opt/chanyew-erp pull --ff-only && sudo chmod 644 /tmp/kl.json && sudo systemctl stop chanyew-erp && sudo -u chanyew node /opt/chanyew-erp/tools/import-access.js /tmp/kl.json MY && sudo systemctl start chanyew-erp && sudo rm /tmp/kl.json
```

Add `--keep-demo` after `MY` to keep the invented Singapore and Bangkok demo records.

