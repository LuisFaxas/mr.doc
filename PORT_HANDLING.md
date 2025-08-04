# Dynamic Port Handling in Mr.Doc

## 🔧 How It Works

Mr.Doc now automatically handles port conflicts when running `npm run dev`:

1. **Checks if port 3000 is available**
2. **If port is in use**, prompts you with options:
   - Kill the process using the port
   - Find another available port automatically
   - Cancel and exit

3. **Saves the chosen port** to a `.port` file
4. **Electron reads the port** from the file
5. **Both processes use the same port**

## 🚀 Running the App

### Easy Way (Recommended)
```bash
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
run-dev.bat
```
This will:
- Check port availability
- Install dependencies if needed
- Start with dynamic port handling

### Manual Way
```bash
npm run dev
```

## 🔍 Port Conflict Resolution

When you run `npm run dev` and port 3000 is busy:

```
⚠️  Port 3000 is in use

Options:
  1) Kill the process and use port 3000
  2) Find another available port
  3) Cancel

Choice (1/2/3):
```

### Option 1: Kill Process
- Automatically kills the process using port 3000
- Frees up the port
- Uses port 3000 as normal

### Option 2: Auto-Find Port
- Searches for next available port (3001, 3002, etc.)
- Uses the first available port found
- Updates all components to use new port

### Option 3: Cancel
- Exits without starting
- Lets you handle the conflict manually

## 🛠️ Manual Port Management

### Check What's Using Ports
```bash
node scripts/check-ports.js
```
Output:
```
✅ Port 3000 - AVAILABLE
❌ Port 3001 - IN USE
✅ Port 3002 - AVAILABLE
```

### Kill Specific Port
```bash
# Using npm script
npm run kill-port

# Windows manual way
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Using npx
npx kill-port 3000
```

### Force Specific Port
```bash
# Windows
set PORT=3005 && npm run dev

# PowerShell
$env:PORT=3005; npm run dev
```

## 📁 Files Involved

1. **`scripts/start-dev.js`** - Main dev server with port handling
2. **`scripts/find-port.js`** - Port availability checker
3. **`scripts/check-ports.js`** - Port status utility
4. **`.port`** - Temporary file storing current port
5. **`ui/.env`** - React app configuration (PORT=0 for auto)

## 🔧 How Components Communicate

```
start-dev.js
    ↓
Finds available port (e.g., 3001)
    ↓
Writes to .port file
    ↓
Starts React on port 3001
    ↓
Electron reads .port file
    ↓
Opens http://localhost:3001
```

## 🚨 Troubleshooting

### App Opens But Shows Blank
- Wait 10-15 seconds for React to compile
- Check if the port in console matches Electron's URL
- Look for React compilation errors

### Port Still Blocked After Killing
```bash
# Force kill all node processes
taskkill /F /IM node.exe

# Then try again
npm run dev
```

### Can't Find .port File
- File is temporary and deleted on exit
- Created in project root during dev
- Ignored by git (.gitignore)

### Want Default Port 3000
1. Make sure nothing else uses port 3000
2. Run `npm run kill-port` to free it
3. Run `npm run dev` and choose option 1

## 🎯 Best Practices

1. **Use `run-dev.bat`** - Handles everything automatically
2. **Close other dev servers** - Frees up common ports
3. **Check ports first** - Run `node scripts/check-ports.js`
4. **Let it auto-select** - Easiest option when port is busy

## 📝 Environment Variables

- `PORT` - Specify exact port to use
- `BROWSER=none` - Prevents opening browser
- `NODE_ENV=development` - Development mode

## 🔄 Port Priority

When searching for ports:
1. Try PORT environment variable
2. Try default 3000
3. Search 3001-3099
4. Fail if none available

## 💡 Tips

- **VSCode Users**: Port notification appears in terminal
- **Multiple Projects**: Each can run on different ports
- **Debugging**: Check `.port` file for current port
- **Production**: Uses static files, no port needed

---

Now you can run Mr.Doc without worrying about port conflicts! 🚀