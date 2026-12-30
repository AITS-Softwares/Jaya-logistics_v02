This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Update Windows UAT on IIS

On the **development server**, open **VS Code as Administrator**, then open a PowerShell terminal.

Run each line separately. **Stop if any command fails.**

### 1. Prepare

```powershell
Set-Location "C:\Apps\Jaya-UAT"
$env:Path = "C:\Apps\Runtimes\node-v22.23.1-win-x64;" + $env:Path
git status --short
```

Review any unexpected local changes before continuing. Keep a backup of the working release.

### 2. Stop and update

```powershell
Stop-Service JayaUAT
git switch main
git pull --ff-only backup main
```

### 3. Install and build

```powershell
npm.cmd ci --legacy-peer-deps
npm.cmd run build
```

### 4. Only after a successful build, start

```powershell
icacls.exe "C:\Apps\Jaya-UAT\.next" /grant "*S-1-5-19:(OI)(CI)(M)"
Start-Service JayaUAT
Get-Service JayaUAT
```

Test **`http://10.0.0.10:8082`** through VPN. **Leave the `Jaya-UAT` IIS site running**; stop and start the Windows service for application updates. Users may see a temporary **502 Bad Gateway** response while the service is stopped.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
