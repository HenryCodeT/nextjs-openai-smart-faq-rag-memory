# Deployment Guide

## Quick Deploy to Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Prerequisites
- GitHub account
- Vercel account (free tier available at https://vercel.com)
- Your OpenAI API key

### Steps

1. **Push to GitHub**
   ```bash
   cd smart-faq-mvp
   git init
   git add .
   git commit -m "Initial commit: Smart FAQ Assistant MVP"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Configure project:
     - Framework Preset: Next.js
     - Root Directory: `./`
     - Build Command: `npm run build`
     - Output Directory: `.next`

3. **Set Environment Variables**
   - In Vercel dashboard → Settings → Environment Variables
   - Add: `OPENAI_API_KEY` = `your-actual-key`
   - Apply to: Production, Preview, Development

4. **Deploy**
   - Click "Deploy"
   - Wait ~2 minutes
   - Your app is live! 🎉

### Post-Deployment
- Vercel provides a URL like: `https://smart-faq-mvp-xxx.vercel.app`
- Every push to main branch auto-deploys
- Preview deployments for pull requests

## Alternative: Deploy to Netlify

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Install Netlify CLI: `npm install -g netlify-cli`
   - Login: `netlify login`
   - Deploy: `netlify deploy --prod`
   - Set environment variable in Netlify dashboard

## Self-Hosting (VPS/Cloud)

### Requirements
- Node.js 18+ installed
- Process manager (PM2 recommended)
- Reverse proxy (nginx/Apache)

### Steps

1. **Clone repository on server**
   ```bash
   git clone <your-repo>
   cd smart-faq-mvp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   echo "OPENAI_API_KEY=your-key-here" > .env
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Start with PM2**
   ```bash
   npm install -g pm2
   pm2 start npm --name "smart-faq" -- start
   pm2 save
   pm2 startup
   ```

6. **Configure nginx** (optional but recommended)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Docker Deployment

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Build and run
```bash
docker build -t smart-faq-mvp .
docker run -p 3000:3000 -e OPENAI_API_KEY=your-key smart-faq-mvp
```

## Environment Variables

Required for all deployments:

| Variable | Description | Example |
|----------|-------------|---------|
| OPENAI_API_KEY | Your OpenAI API key | sk-proj-... |

Optional:

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | production |

## Database Considerations

### Development (current setup)
- Uses `db.json` file in project root
- Perfect for testing and development
- Single instance only

### Production (recommended upgrades)

**Option 1: SQLite with Persistent Volume**
- Mount volume in Docker/Cloud
- Simple, file-based
- Works for small-medium scale

**Option 2: PostgreSQL/MySQL**
- Replace lowdb with Prisma + PostgreSQL
- Scalable, multi-instance
- Best for production

**Option 3: Redis**
- Fast, in-memory
- Great for sessions/preferences
- Requires Redis server

## Scaling Considerations

### Single Server (Current)
- Good for: Up to ~1000 daily users
- Limitations: File-based DB, single instance

### Multi-Instance
- Add Redis for shared session storage
- Use PostgreSQL for preferences
- Load balancer (Vercel/Netlify handle this)

### Serverless (Vercel/Netlify)
- Each API call is independent
- Need external DB (Supabase, PlanetScale)
- Auto-scales with traffic

## Security Checklist

Before deploying:

- [ ] OpenAI API key in environment variables (not in code)
- [ ] `.env` file in `.gitignore`
- [ ] Rate limiting implemented (if needed)
- [ ] CORS configured properly
- [ ] HTTPS enabled (Vercel/Netlify do this automatically)
- [ ] Input validation on API routes
- [ ] Error messages don't leak sensitive info

## Monitoring

### Basic (Free)
- Vercel Analytics (built-in)
- OpenAI API usage dashboard
- Browser DevTools

### Advanced (Paid)
- Sentry for error tracking
- LogRocket for session replay
- DataDog/New Relic for APM

## Cost Estimates

### Hosting
- **Vercel Free Tier**: $0 (100GB bandwidth, unlimited deployments)
- **Netlify Free Tier**: $0 (100GB bandwidth)
- **VPS (DigitalOcean)**: $5-10/month

### OpenAI API
- **GPT-4o**: ~$0.005 per request (500 tokens)
- **1000 requests/month**: ~$5
- **10,000 requests/month**: ~$50

### Total Estimate
- **Low traffic** (<1000 users/month): ~$5-10/month
- **Medium traffic** (10,000 users/month): ~$50-60/month
- **High traffic** (100,000 users/month): ~$500+/month

## Troubleshooting Deployment

### Build Fails
```
Error: Cannot find module 'next'
→ Solution: Ensure package.json is committed and dependencies install correctly
```

### API Key Not Found
```
Error: OpenAI API key not configured
→ Solution: Set OPENAI_API_KEY in environment variables
```

### Database Errors
```
Error: ENOENT: no such file or directory, open 'db.json'
→ Solution: Ensure write permissions, or upgrade to external DB
```

### 502 Bad Gateway
```
→ Solution: Check if app is running (PM2 status), restart if needed
```

## Post-Deployment Testing

1. Visit deployed URL
2. Send test message: "What is the refund policy?"
3. Set preference: "I want concise answers"
4. Verify preference persists across page reloads
5. Check OpenAI API usage in dashboard

## Updates & Maintenance

### Updating Knowledge Base
```bash
# Edit knowledge_base.txt
git add knowledge_base.txt
git commit -m "Update knowledge base"
git push
# Vercel auto-deploys
```

### Updating Code
```bash
# Make changes
npm run dev  # Test locally
git add .
git commit -m "Description of changes"
git push
# Auto-deployment triggers
```

## Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **OpenAI Status**: https://status.openai.com
- **GitHub Issues**: For project-specific problems

---

**Recommended for Beginners**: Start with Vercel deployment. It's free, automatic, and handles most complexity for you.

**Recommended for Production**: Vercel + PostgreSQL (via Supabase/Neon) for scalability.
