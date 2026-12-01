param(
    [Parameter(Mandatory)][ValidateSet('Activate','Click','Move','Key')][string]$Action,
    [int]$X,
    [int]$Y,
    [ValidateSet(9,38,40)][int]$Key
)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Threading;

public static class FirefoxInput {
    [StructLayout(LayoutKind.Sequential)] public struct Point {
        public int x, y;
        public Point(int x, int y) { this.x = x; this.y = y; }
    }
    [DllImport("user32")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32")] public static extern IntPtr GetAncestor(IntPtr window, uint flags);
    [DllImport("user32")] public static extern IntPtr WindowFromPoint(Point point);
    [DllImport("user32")] public static extern bool SetCursorPos(int x, int y);
    [DllImport("user32")] public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
    [DllImport("user32")] public static extern uint GetDpiForWindow(IntPtr window);
    [DllImport("user32")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
    [DllImport("user32")] private static extern bool AttachThreadInput(uint source, uint destination, bool attach);
    [DllImport("user32")] private static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32")] private static extern bool BringWindowToTop(IntPtr window);
    [DllImport("user32")] private static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32")] private static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extra);
    [DllImport("user32")] private static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
    [DllImport("user32")] private static extern uint MapVirtualKey(uint code, uint mode);
    [DllImport("kernel32")] private static extern uint GetCurrentThreadId();

    public static void Activate(IntPtr window) {
        uint foregroundThread = GetWindowThreadProcessId(GetForegroundWindow(), out _);
        uint targetThread = GetWindowThreadProcessId(window, out _);
        uint current = GetCurrentThreadId();
        bool joinedForeground = foregroundThread != 0 && foregroundThread != current && AttachThreadInput(current, foregroundThread, true);
        bool joinedTarget = targetThread != 0 && targetThread != current && targetThread != foregroundThread && AttachThreadInput(current, targetThread, true);
        try {
            ShowWindowAsync(window, 3);
            BringWindowToTop(window);
            SetForegroundWindow(window);
        } finally {
            if (joinedTarget) AttachThreadInput(current, targetThread, false);
            if (joinedForeground) AttachThreadInput(current, foregroundThread, false);
        }
    }

    public static void Click() {
        mouse_event(2, 0, 0, 0, UIntPtr.Zero);
        Thread.Sleep(35);
        mouse_event(4, 0, 0, 0, UIntPtr.Zero);
    }

    public static void Press(byte key) {
        byte scan = (byte)MapVirtualKey(key, 0);
        uint flags = key == 9 ? 0u : 1u;
        keybd_event(key, scan, flags, UIntPtr.Zero);
        Thread.Sleep(35);
        keybd_event(key, scan, flags | 2u, UIntPtr.Zero);
    }
}
"@
[void][FirefoxInput]::SetProcessDpiAwarenessContext([IntPtr]::new(-4))
$profilePath = $env:PHOENIX_QA_PROFILE_PATH
if (!$profilePath -or !(Test-Path -LiteralPath $profilePath)) { throw 'Missing isolated Firefox profile.' }
$candidates = @(Get-CimInstance Win32_Process -Filter "Name = 'firefox.exe'" |
    Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePath) } |
    ForEach-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue } |
    Where-Object { $_.MainWindowHandle -ne 0 })
if ($candidates.Count -ne 1) { throw "Expected one isolated Firefox window. Found $($candidates.Count)." }
$target = $candidates[0].MainWindowHandle
$previousWindow = [FirefoxInput]::GetForegroundWindow()
if ($Action -eq 'Activate' -or $previousWindow -ne $target) {
    [FirefoxInput]::Activate($target)
    Start-Sleep -Milliseconds 270
}
if ([FirefoxInput]::GetForegroundWindow() -ne $target) { throw 'Isolated Firefox window is not in the foreground.' }
if ($Action -in @('Click','Move')) {
    $hit = [FirefoxInput]::WindowFromPoint([FirefoxInput+Point]::new($X,$Y))
    if ([FirefoxInput]::GetAncestor($hit,2) -ne $target) { throw 'Input coordinates are outside the isolated Firefox window.' }
    if (![FirefoxInput]::SetCursorPos($X,$Y)) { throw 'Could not move the test mouse pointer.' }
    if ($Action -eq 'Click') { [FirefoxInput]::Click() }
}
if ($Action -eq 'Key') { [FirefoxInput]::Press([byte]$Key) }
Start-Sleep -Milliseconds 90
[ordered]@{action=$Action;foreground=$target.ToInt64();dpi=[FirefoxInput]::GetDpiForWindow($target);reacquired=($previousWindow -ne $target)} | ConvertTo-Json -Compress

