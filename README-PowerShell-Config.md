# PowerShell Default Terminal Configuration

This workspace has been configured to make PowerShell the default terminal for VSCode and your system.

## Files Created

### VSCode Configuration Files
- **`.vscode/settings.json`** - VSCode workspace settings with PowerShell as default terminal
- **`.vscode/extensions.json`** - Recommends the official PowerShell extension for VSCode
- **`.vscode/tasks.json`** - Pre-configured PowerShell tasks for terminal operations

### PowerShell Setup Script
- **`powershell-setup.ps1`** - System-wide PowerShell configuration script

## Quick Start

### 1. Run the PowerShell Setup Script
Open PowerShell as Administrator and run:
```powershell
# Navigate to your workspace directory
cd "C:\Users\Hp\Desktop\Linka-New"

# Run the setup script
.\powershell-setup.ps1
```

### 2. Install PowerShell Extension (Optional but Recommended)
VSCode will automatically recommend installing the PowerShell extension. You can also install it manually:
- Press `Ctrl+Shift+X` to open Extensions
- Search for "PowerShell"
- Install "PowerShell" by Microsoft

### 3. Restart VSCode
Close and reopen VSCode to apply the new terminal settings.

## Configuration Details

### VSCode Terminal Settings
The settings.json includes:
- **Primary Configuration**: PowerShell as the default integrated terminal
- **Alternative Profiles**: PowerShell 7 and Command Prompt are also available
- **Enhanced Args**: PowerShell starts with `-NoProfile` for faster loading

### PowerShell Profile Features
The setup script creates a PowerShell profile with:
- **Useful Aliases**: `ll` for `Get-ChildItem`, `la` for `Get-ChildItem -Force`
- **Quick Navigation**: `..`, `...`, `....` for parent directory navigation
- **VSCode Integration**: `code .` to open current folder in VSCode
- **Git Shortcuts**: `gs`, `ga`, `gc`, `gp`, `gl` for common Git operations
- **Enhanced Functions**: `clc` to clear and show current directory with contents

### Terminal Profiles Available
1. **PowerShell** (Default) - Standard Windows PowerShell
2. **PowerShell 7** - Latest PowerShell Core (if installed)
3. **Command Prompt** - Traditional Windows cmd

## Verification

### Check VSCode Configuration
1. Open VSCode terminal (`Ctrl+``)
2. You should see PowerShell as the default
3. Type `echo $PSVersionTable` to verify PowerShell version

### Check System-Wide Configuration
1. Open PowerShell outside VSCode
2. Your custom profile should be loaded
3. Try aliases: `ll`, `code .`, `gs`

## Troubleshooting

### Terminal Doesn't Open as PowerShell
1. Check `.vscode/settings.json` exists and is properly formatted
2. Restart VSCode completely
3. Verify PowerShell is installed: `where powershell` in Command Prompt

### Profile Not Loading
1. Check profile exists: `$PROFILE` in PowerShell
2. Reload profile: `. $PROFILE`
3. Check execution policy: `Get-ExecutionPolicy`

### PowerShell Extension Issues
1. Uninstall and reinstall the PowerShell extension
2. Check VSCode console for errors (Help > Toggle Developer Tools)

## System-Wide PowerShell Configuration

### Set as Default System Terminal
To make PowerShell the default terminal system-wide:

1. **Windows Terminal Settings**:
   - Open Windows Terminal
   - Press `Ctrl+,` for settings
   - Set PowerShell as default profile

2. **Windows Association**:
   - Open Settings > Apps > Default apps
   - Change file association for `.bat` and `.cmd` files to use PowerShell

3. **Registry Configuration** (Advanced):
   - Modify `HKEY_CURRENT_USER\SOFTWARE\Microsoft\Command Processor` registry keys
   - Set `AutoRun` to PowerShell profile path

## Command Reference

Once configured, use these commands in your PowerShell terminal:

### File Operations
- `ll` - List files with details
- `la` - List all files including hidden
- `clc` - Clear screen and show directory

### Navigation
- `..` - Go to parent directory
- `...` - Go up two levels
- `....` - Go up three levels
- `code .` - Open current folder in VSCode

### Git Operations
- `gs` - Git status
- `ga .` - Git add all files
- `gc "commit message"` - Git commit with message
- `gp` - Git push
- `gl` - Git pull

### System Information
- `echo $PSVersionTable` - Show PowerShell version
- `$PROFILE` - Show profile location
- `Get-ExecutionPolicy` - Show execution policy

## Making Changes

### Modify VSCode Terminal Settings
Edit `.vscode/settings.json` to change terminal configurations.

### Update PowerShell Profile
Edit your PowerShell profile directly:
```powershell
notepad $PROFILE
```

### Add Custom Aliases
Add new aliases to your PowerShell profile:
```powershell
Set-Alias myalias My-Custom-Command
```

## Next Steps

1. **Customize Your Profile**: Edit the PowerShell profile to add your preferred aliases and functions
2. **Install PowerShell 7**: Download from GitHub for the latest features
3. **Theme Your Terminal**: Use PowerShell modules like posh-git for better Git integration
4. **Explore VSCode Terminal Features**: Use multiple terminals, terminal splitting, etc.

---

This configuration ensures PowerShell is permanently set as your default terminal across VSCode and the entire system.