# Deployment Guide

## 🚀 Deployment Options

### Option 1: Docker (Recommended)

#### 1. Create Dockerfile for Backend

```dockerfile
# apps/api/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 4000

CMD ["npm", "start"]
```

#### 2. Create Dockerfile for Frontend

```dockerfile
# apps/web/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npm", "start"]
```

#### 3. Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build:
      context: ./apps/api
    ports:
      - "4000:4000"
    volumes:
      - ./apps/api/uploads:/app/uploads
      - ./apps/api/sqlite.db:/app/sqlite.db
    environment:
      - PORT=4000
      - DATABASE_URL=/app/sqlite.db
      - UPLOAD_DIR=/app/uploads

  web:
    build:
      context: ./apps/web
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://api:4000
    depends_on:
      - api
```

Run with:
```bash
docker-compose up -d
```

---

### Option 2: Vercel (Frontend Only)

#### Deploy Frontend to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd apps/web
   vercel
   ```

3. **Configure Environment Variables** in Vercel Dashboard:
   - `NEXT_PUBLIC_API_URL`: Your backend API URL

#### Note: Backend needs separate hosting (see Option 3)

---

### Option 3: Traditional VPS (DigitalOcean, AWS EC2, etc.)

#### 1. Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. Install PM2

```bash
sudo npm install -g pm2
```

#### 3. Clone and Setup

```bash
git clone <your-repo>
cd OCR-APP
npm install
```

#### 4. Configure Environment

```bash
cd apps/api
cp .env.example .env
# Edit .env with production values

cd ../web
cp .env.example .env.local
# Edit .env.local with production API URL
```

#### 5. Build Applications

```bash
cd OCR-APP
npm run build
```

#### 6. Setup PM2 Ecosystem

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'ocr-api',
      cwd: './apps/api',
      script: 'dist/index.js',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
    },
    {
      name: 'ocr-web',
      cwd: './apps/web',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
```

#### 7. Start with PM2

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 8. Setup Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/ocr-app

server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 10M;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/ocr-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 9. Setup SSL with Let's Encrypt

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

### Option 4: Heroku

#### Backend (API)

1. **Create Heroku app**
   ```bash
   cd apps/api
   heroku create ocr-api
   ```

2. **Add buildpack**
   ```bash
   heroku buildpacks:set heroku/nodejs
   ```

3. **Configure environment**
   ```bash
   heroku config:set NODE_ENV=production
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

#### Frontend (Web)

Similar process or deploy to Vercel.

---

## 📝 Production Checklist

### Backend
- [ ] Set production environment variables
- [ ] Change DATABASE_URL to production database
- [ ] Configure proper CORS origins
- [ ] Set up file storage (local or cloud)
- [ ] Enable HTTPS
- [ ] Set up monitoring (e.g., PM2, DataDog)
- [ ] Configure log rotation
- [ ] Set up automated backups for database
- [ ] Increase file upload limits if needed
- [ ] Set up rate limiting

### Frontend
- [ ] Update NEXT_PUBLIC_API_URL to production API
- [ ] Enable production optimizations
- [ ] Configure CDN for static assets
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Enable analytics if needed
- [ ] Test on multiple devices/browsers
- [ ] Optimize images and assets
- [ ] Configure caching headers

### Database
- [ ] Run migrations in production
- [ ] Set up automated backups
- [ ] Configure proper indexes
- [ ] Consider migration to PostgreSQL for production
- [ ] Set up monitoring

### Security
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Add rate limiting
- [ ] Implement authentication (if needed)
- [ ] Sanitize file uploads
- [ ] Set up firewall rules
- [ ] Regular security updates
- [ ] Environment variable security

---

## 🔧 Environment Variables

### Production Backend (.env)
```env
NODE_ENV=production
PORT=4000
DATABASE_URL=/path/to/production/sqlite.db
UPLOAD_DIR=/path/to/uploads
CORS_ORIGIN=https://your-frontend-domain.com
```

### Production Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NODE_ENV=production
```

---

## 📊 Monitoring

### PM2 Monitoring
```bash
pm2 monit
pm2 logs
pm2 status
```

### Log Files
- Backend: Check PM2 logs or Docker logs
- Frontend: Check Next.js logs
- Nginx: `/var/log/nginx/access.log` and `error.log`

---

## 🔄 Updates and Maintenance

### Update Application
```bash
git pull
npm install
npm run build
pm2 restart all
```

### Database Backups
```bash
# SQLite backup
cp apps/api/sqlite.db apps/api/sqlite.db.backup.$(date +%Y%m%d)
```

### Monitor Disk Space
```bash
df -h
du -sh apps/api/uploads/
```

---

## 🚨 Troubleshooting

### Port Already in Use
```bash
lsof -i :3000
lsof -i :4000
kill -9 <PID>
```

### PM2 Issues
```bash
pm2 kill
pm2 start ecosystem.config.js
```

### Database Locked
```bash
# Check for processes using database
lsof | grep sqlite.db
```

### High Memory Usage
```bash
pm2 restart all
```

---

## 📚 Additional Resources

- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [PM2 Documentation](https://pm2.keymetrics.io/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Vercel Documentation](https://vercel.com/docs)

---

## 💡 Best Practices

1. **Always test in staging before production**
2. **Keep dependencies updated**
3. **Monitor application performance**
4. **Set up automated backups**
5. **Use environment variables for configuration**
6. **Implement proper logging**
7. **Set up health checks**
8. **Use HTTPS in production**
9. **Implement rate limiting**
10. **Regular security audits**
