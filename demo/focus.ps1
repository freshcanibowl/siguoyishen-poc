Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class W { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n); }'
$p = Get-Process -Id $args[0]
[W]::ShowWindow($p.MainWindowHandle, 3)
[W]::SetForegroundWindow($p.MainWindowHandle)
Write-Output 'foreground ok'
