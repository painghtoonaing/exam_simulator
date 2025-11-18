# Step 1: Run npm install
```bash
npm install
```

# Step 2: Create .env.local Environment Variables in project's root directory
```bash
# Create .env.local
nano .env.local
```

### Add this variables
```bash
# Database
DATABASE_URL="file:./db/custom.db"

# NextAuth (if using authentication)
NEXTAUTH_URL="http://localhost:3000/api/auth"
NEXTAUTH_SECRET="your-secret-key-here"
```

### You can generate random secret key using node command
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

# Step 3: Initialize prisma and db push
```bash
npx prisma generate
npm install -g dotenv-cli
dotenv -e .env.local -- npx prisma db push
```

# Step 4: Start the application
```bash
npm run dev
```

