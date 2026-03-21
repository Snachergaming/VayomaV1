# Running Vyoma Guardian Angel Locally in VS Code

## Prerequisites
1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **VS Code** - [Download](https://code.visualstudio.com/)
3. **Git** (optional) - [Download](https://git-scm.com/)

---

## Step 1: Download the Project

### Option A: Download from this environment
Download the `frontend` folder and `supabase_backend` folder from this workspace.

### Option B: Clone from Git (if you push to GitHub)
```bash
git clone https://github.com/your-username/vyoma-guardian-angel.git
cd vyoma-guardian-angel
```

---

## Step 2: Open in VS Code

1. Open VS Code
2. Go to **File** → **Open Folder**
3. Select the project folder (the one containing `package.json`)

---

## Step 3: Install Dependencies

Open the integrated terminal in VS Code: **Terminal** → **New Terminal** (or `Ctrl+`` `)

```bash
# Using npm
npm install

# OR using yarn (recommended)
yarn install
```

---

## Step 4: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://oziiqsdhvmzpbooiednm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96aWlxc2Rodm16cGJvb2llZG5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzU0MzgsImV4cCI6MjA4NTcxMTQzOH0.mERVh5rIivhOqP8YEat65XUAnaF3sBuUSrZjpnQQ-Tg
```

---

## Step 5: Set Up Supabase Backend (One-time)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/oziiqsdhvmzpbooiednm)
2. Click **SQL Editor** in the sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase_backend/05_complete_setup.sql`
5. Paste and click **Run**
6. ✅ Your database is now set up!

---

## Step 6: Run the App

```bash
# Using npm
npm run dev

# OR using yarn
yarn dev
```

The app will start at: **http://localhost:5173** (default Vite port)

---

## VS Code Recommended Extensions

Install these for a better development experience:

1. **ESLint** - `dbaeumer.vscode-eslint`
2. **Prettier** - `esbenp.prettier-vscode`
3. **Tailwind CSS IntelliSense** - `bradlc.vscode-tailwindcss`
4. **TypeScript Vue Plugin (Volar)** - For TypeScript support
5. **Auto Rename Tag** - `formulahendry.auto-rename-tag`

---

## Project Structure

```
vyoma-guardian-angel/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/           # Page components (screens)
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions
│   ├── integrations/    # Supabase client & types
│   └── types/           # TypeScript types
├── public/              # Static assets
├── supabase_backend/    # SQL files for backend setup
├── .env.local           # Environment variables (create this)
├── package.json         # Dependencies
├── vite.config.ts       # Vite configuration
└── tailwind.config.js   # Tailwind CSS configuration
```

---

## Common Commands

```bash
# Start development server
yarn dev

# Build for production
yarn build

# Preview production build
yarn preview

# Run linting
yarn lint

# Run tests
yarn test
```

---

## Troubleshooting

### Error: "VITE_SUPABASE_URL is not defined"
- Make sure `.env.local` file exists in the project root
- Restart the dev server after creating/modifying `.env.local`

### Error: "Cannot find module..."
- Run `yarn install` or `npm install` again
- Delete `node_modules` folder and reinstall:
  ```bash
  rm -rf node_modules
  yarn install
  ```

### Port 5173 already in use
- Either stop the other process using that port, or:
  ```bash
  yarn dev --port 3000
  ```

### Database errors (permission denied, relation not found)
- Make sure you ran `05_complete_setup.sql` in Supabase SQL Editor
- Check if RLS policies are enabled

---

## Need Help?

- **Supabase Docs**: https://supabase.com/docs
- **Vite Docs**: https://vitejs.dev/guide/
- **React Router Docs**: https://reactrouter.com/

---

Happy coding! 🛡️
