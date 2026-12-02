# impyar-fp: local fingerprint helper for the Futronic USB scanner (FS80H / FS88H ...), sig1.
# Stock Windows 10/11: Windows PowerShell 5.1 + .NET Framework only (no install, no compile step).
# Listens ONLY on 127.0.0.1 (default port 17917, config.json next to this file). Contract (fixed, the page follows it):
#   GET  /status  -> 200 {"ok":true,"app":"impyar-fp","v":1,"device":true|false,"model":"...","error":"... (only when device false)"}
#   POST /capture {"timeout":15000} -> 200 {"ok":true,"png":"data:image/png;base64,...","w":W,"h":H,"q":0-100|null}
#                                    or 200 {"ok":false,"code":"nodevice|nodll|timeout|busy|error","error":"..."}
#   CORS: Access-Control-Allow-Origin echoes Origin only when it is in allowedOrigins; OPTIONS preflight -> 204 with
#   Allow-Methods "GET, POST, OPTIONS", Allow-Headers "Content-Type", Allow-Private-Network "true". Any other Origin -> 403,
#   nothing captured. Host must be 127.0.0.1:<port> or localhost:<port> (DNS rebinding guard) -> else 403.
#   Protocol errors: 400 bad request, 404 unknown path, 405 wrong method, 413 body over 64 KB; all {"ok":false,"code":"error",...}.
# One capture at a time (a second one answers "busy"). No other endpoints, no files written except the optional log (no images).
# Usage: fp-helper.ps1 [-Mock] [-Port n] [-Config path] [-DllPath path] [-MockDelayMs n] [-Log]
#   -Mock: no device / DLL needed: /status says device true, model "mock"; /capture returns a synthetic fingerprint after ~300 ms.
#     Only for a page on http://localhost:* / http://127.0.0.1:* (or no Origin): any other allowed site (the live clinic site) gets
#     /status device false + error, and /capture {"ok":false,"code":"error"} at once, so a synthetic print never reaches a real patient.
# A 32-bit ftrScanAPI.dll needs 32-bit PowerShell: start-fp-helper-32.cmd. This file must stay pure ASCII (Windows PowerShell
# reads files without a BOM in the ANSI code page): the Persian messages below are \u escapes inside the C# source.
param([switch]$Mock, [int]$Port = 0, [string]$Config = '', [string]$DllPath = '', [int]$MockDelayMs = -1, [switch]$Log)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $Config) { $Config = Join-Path $here 'config.json' }
$cfg = $null
if (Test-Path -LiteralPath $Config) {
  try { $cfg = (Get-Content -LiteralPath $Config -Raw -Encoding UTF8) | ConvertFrom-Json }
  catch { [Console]::Error.WriteLine('impyar-fp: config.json is not valid JSON, using the defaults: ' + $_.Exception.Message) }
}
$origins = @('https://alavi.itpelc.ir', 'https://alavi-stage.itpelc.ir', 'https://roshantalab.impyar.ir', 'http://localhost:*', 'http://127.0.0.1:*')
if ($cfg -and $null -ne $cfg.allowedOrigins) { $origins = @($cfg.allowedOrigins | ForEach-Object { [string]$_ }) }
$p = 17917
if ($cfg -and $cfg.port) { $p = [int]$cfg.port }
if ($Port -gt 0) { $p = $Port }
$dll = ''
if ($cfg -and $cfg.dllPath) { $dll = [string]$cfg.dllPath }
if ($DllPath) { $dll = $DllPath }
$mockOn = [bool]$Mock
if ($cfg -and $cfg.mock -eq $true) { $mockOn = $true }
$delay = 300
if ($cfg -and $null -ne $cfg.mockDelayMs) { $delay = [int]$cfg.mockDelayMs }
if ($MockDelayMs -ge 0) { $delay = $MockDelayMs }
$logPath = ''
if ($Log -or ($cfg -and $cfg.log -eq $true)) { $logPath = Join-Path $here 'fp-helper.log' }

$src = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

namespace ImpyarFp {

public static class Msg {
  public const string NoDevice = "\u0627\u0633\u06a9\u0646\u0631 \u0627\u062b\u0631 \u0627\u0646\u06af\u0634\u062a \u0648\u0635\u0644 \u0646\u06cc\u0633\u062a \u06cc\u0627 \u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u062f\u06cc\u06af\u0631\u06cc \u0627\u0632 \u0622\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0645\u06cc\u200c\u06a9\u0646\u062f.";
  public const string NoDll = "\u062f\u0631\u0627\u06cc\u0648\u0631 \u0627\u0633\u06a9\u0646\u0631 (ftrScanAPI.dll) \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f. \u062f\u0631\u0627\u06cc\u0648\u0631 Futronic \u0631\u0627 \u0646\u0635\u0628 \u06a9\u0646\u06cc\u062f.";
  public const string NoDllPath = "\u0641\u0627\u06cc\u0644 ftrScanAPI.dll \u062f\u0631 \u0645\u0633\u06cc\u0631\u06cc \u06a9\u0647 \u062f\u0631 config.json \u0646\u0648\u0634\u062a\u0647 \u0634\u062f\u0647 \u0646\u06cc\u0633\u062a.";
  public const string Need32 = "ftrScanAPI.dll \u0646\u0633\u062e\u0647\u200c\u06cc \u06f3\u06f2 \u0628\u06cc\u062a\u06cc \u0627\u0633\u062a\u061b start-fp-helper-32.cmd \u0631\u0627 \u0627\u062c\u0631\u0627 \u06a9\u0646\u06cc\u062f.";
  public const string Need64 = "ftrScanAPI.dll \u0646\u0633\u062e\u0647\u200c\u06cc \u06f6\u06f4 \u0628\u06cc\u062a\u06cc \u0627\u0633\u062a\u061b start-fp-helper.cmd \u0631\u0627 \u0627\u062c\u0631\u0627 \u06a9\u0646\u06cc\u062f.";
  public const string BadDll = "\u0641\u0627\u06cc\u0644 ftrScanAPI.dll \u062f\u0631\u0633\u062a \u0646\u06cc\u0633\u062a. \u062f\u0631\u0627\u06cc\u0648\u0631 Futronic \u0631\u0627 \u062f\u0648\u0628\u0627\u0631\u0647 \u0646\u0635\u0628 \u06a9\u0646\u06cc\u062f.";
  public const string DllDeps = "\u0641\u0627\u06cc\u0644\u200c\u0647\u0627\u06cc \u06a9\u0646\u0627\u0631 ftrScanAPI.dll \u06a9\u0627\u0645\u0644 \u0646\u06cc\u0633\u062a. \u062f\u0631\u0627\u06cc\u0648\u0631 Futronic \u0631\u0627 \u062f\u0648\u0628\u0627\u0631\u0647 \u0646\u0635\u0628 \u06a9\u0646\u06cc\u062f.";
  public const string Timeout = "\u0627\u0646\u06af\u0634\u062a \u0631\u0648\u06cc \u0627\u0633\u06a9\u0646\u0631 \u06af\u0630\u0627\u0634\u062a\u0647 \u0646\u0634\u062f. \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  public const string Busy = "\u0627\u0633\u06a9\u0646\u0631 \u0645\u0634\u063a\u0648\u0644 \u06af\u0631\u0641\u062a\u0646 \u0627\u062b\u0631 \u0627\u0646\u06af\u0634\u062a \u062f\u06cc\u06af\u0631\u06cc \u0627\u0633\u062a.";
  public const string ScanError = "\u062e\u0637\u0627 \u062f\u0631 \u0627\u0633\u06a9\u0646\u0631 (\u06a9\u062f {0}). \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  public const string Error = "\u062e\u0637\u0627 \u062f\u0631 \u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u0627\u0633\u06a9\u0646\u0631. \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.";
  public const string Forbidden = "\u0627\u06cc\u0646 \u0633\u0627\u06cc\u062a \u0627\u062c\u0627\u0632\u0647\u200c\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0627\u0632 \u0627\u0633\u06a9\u0646\u0631 \u0631\u0627 \u0646\u062f\u0627\u0631\u062f.";
  public const string BadRequest = "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a.";
  public const string NotFound = "\u0622\u062f\u0631\u0633 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a.";
  public const string BadMethod = "\u0631\u0648\u0634 \u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a.";
  public const string MockLocal = "\u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u0627\u0633\u06a9\u0646\u0631 \u062f\u0631 \u062d\u0627\u0644\u062a \u0622\u0632\u0645\u0627\u06cc\u0634\u06cc (Mock) \u0628\u0627\u0632 \u0627\u0633\u062a \u0648 \u0628\u0631\u0627\u06cc \u0628\u06cc\u0645\u0627\u0631 \u0627\u062b\u0631 \u0627\u0646\u06af\u0634\u062a \u0646\u0645\u06cc\u200c\u06af\u06cc\u0631\u062f. \u0622\u0646 \u0631\u0627 \u0628\u0628\u0646\u062f\u06cc\u062f \u0648 \u0628\u062f\u0648\u0646 Mock \u062f\u0648\u0628\u0627\u0631\u0647 \u0628\u0627\u0632 \u06a9\u0646\u06cc\u062f.";
  public const string TooBig = "\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u062e\u06cc\u0644\u06cc \u0628\u0632\u0631\u06af \u0627\u0633\u062a.";
}

public class Result {
  public bool Ok; public string Code; public string Error; public byte[] Gray; public int W; public int H;
  public static Result Fail(string code, string error) { Result r = new Result(); r.Code = code; r.Error = error; return r; }
}

// Futronic ftrScanAPI.dll, loaded at run time (path from the config or found automatically), functions bound by name.
public class Ftr {
  [DllImport("kernel32", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr LoadLibraryExW(string path, IntPtr file, uint flags);
  [DllImport("kernel32", CharSet = CharSet.Ansi, ExactSpelling = true)] static extern IntPtr GetProcAddress(IntPtr h, string name);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate IntPtr OpenFn();
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate void CloseFn(IntPtr h);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate int HPFn(IntPtr h, IntPtr p);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate int FrameFn(IntPtr h, IntPtr buf, IntPtr par);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate int ImageFn(IntPtr h, int dose, IntPtr buf);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate int DiodesFn(IntPtr h, byte green, byte red);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, SetLastError = true)] public delegate uint LastErrFn();
  const uint ERROR_EMPTY = 4306, MOVABLE_FINGER = 0x20000001, NO_FRAME = 0x20000002;

  public string Path;
  OpenFn open; CloseFn close; HPFn getSize, present; FrameFn getFrame; ImageFn getImage; DiodesFn diodes; LastErrFn lastErr;

  static T Bind<T>(IntPtr lib, string name) where T : class {
    IntPtr f = GetProcAddress(lib, name);
    if (f == IntPtr.Zero) return null;
    return Marshal.GetDelegateForFunctionPointer(f, typeof(T)) as T;
  }

  // PE machine of a DLL file: 0x14c x86, 0x8664 x64; -1 if not a PE file
  public static int Machine(string path) {
    try {
      using (FileStream fs = File.OpenRead(path)) {
        BinaryReader br = new BinaryReader(fs);
        if (fs.Length < 64 || br.ReadUInt16() != 0x5A4D) return -1;
        fs.Seek(0x3C, SeekOrigin.Begin); int pe = br.ReadInt32();
        if (pe < 0 || pe + 6 > fs.Length) return -1;
        fs.Seek(pe, SeekOrigin.Begin);
        if (br.ReadUInt32() != 0x00004550) return -1;
        return br.ReadUInt16();
      }
    } catch { return -1; }
  }

  static void Find(string dir, int depth, List<string> found) {
    try {
      string f = System.IO.Path.Combine(dir, "ftrScanAPI.dll");
      if (File.Exists(f)) found.Add(f);
      if (depth <= 0) return;
      foreach (string d in Directory.GetDirectories(dir)) Find(d, depth - 1, found);
    } catch { }
  }

  public static List<string> Candidates(string helperDir) {
    List<string> c = new List<string>();
    bool x64 = IntPtr.Size == 8;
    c.Add(System.IO.Path.Combine(helperDir, "ftrScanAPI.dll"));
    c.Add(System.IO.Path.Combine(helperDir, x64 ? "x64" : "x86", "ftrScanAPI.dll"));
    c.Add(System.IO.Path.Combine(Environment.SystemDirectory, "ftrScanAPI.dll"));
    string win = Environment.GetEnvironmentVariable("WINDIR") ?? @"C:\Windows";
    c.Add(System.IO.Path.Combine(win, "SysWOW64", "ftrScanAPI.dll"));
    c.Add(System.IO.Path.Combine(win, "Sysnative", "ftrScanAPI.dll"));
    foreach (string ev in new string[] { "ProgramW6432", "ProgramFiles", "ProgramFiles(x86)" }) {
      string pf = Environment.GetEnvironmentVariable(ev);
      if (String.IsNullOrEmpty(pf) || !Directory.Exists(pf)) continue;
      try {
        foreach (string d in Directory.GetDirectories(pf))
          if (System.IO.Path.GetFileName(d).IndexOf("futronic", StringComparison.OrdinalIgnoreCase) >= 0) Find(d, 4, c);
      } catch { }
    }
    List<string> u = new List<string>();
    foreach (string p in c) { string f; try { f = System.IO.Path.GetFullPath(p); } catch { continue; }
      if (File.Exists(f) && !u.Exists(delegate(string x) { return String.Equals(x, f, StringComparison.OrdinalIgnoreCase); })) u.Add(f); }
    return u;
  }

  // load: the configured path only, or the first found file of this process's bitness. code/error set on failure.
  public static Ftr Load(string configured, string helperDir, out string code, out string error) {
    code = null; error = null;
    int want = IntPtr.Size == 8 ? 0x8664 : 0x14c;
    List<string> cand;
    if (!String.IsNullOrEmpty(configured)) {
      string p = Environment.ExpandEnvironmentVariables(configured);
      if (!System.IO.Path.IsPathRooted(p)) p = System.IO.Path.Combine(helperDir, p);
      if (!File.Exists(p)) { code = "nodll"; error = Msg.NoDllPath; return null; }
      cand = new List<string>(); cand.Add(System.IO.Path.GetFullPath(p));
    } else cand = Candidates(helperDir);
    if (cand.Count == 0) { code = "nodll"; error = Msg.NoDll; return null; }
    string firstErr = null;
    foreach (string p in cand) {
      int m = Machine(p);
      if (m != want) {
        if (firstErr == null) firstErr = m == 0x14c ? Msg.Need32 : m == 0x8664 ? Msg.Need64 : Msg.BadDll;
        continue;
      }
      IntPtr lib = LoadLibraryExW(p, IntPtr.Zero, 0x8); // LOAD_WITH_ALTERED_SEARCH_PATH: its own folder for its dependencies
      if (lib == IntPtr.Zero) {
        int e = Marshal.GetLastWin32Error();
        if (firstErr == null) firstErr = e == 193 ? (IntPtr.Size == 8 ? Msg.Need32 : Msg.Need64) : e == 126 ? Msg.DllDeps : Msg.BadDll;
        continue;
      }
      Ftr f = new Ftr(); f.Path = p;
      f.open = Bind<OpenFn>(lib, "ftrScanOpenDevice"); f.close = Bind<CloseFn>(lib, "ftrScanCloseDevice");
      f.getSize = Bind<HPFn>(lib, "ftrScanGetImageSize"); f.present = Bind<HPFn>(lib, "ftrScanIsFingerPresent");
      f.getFrame = Bind<FrameFn>(lib, "ftrScanGetFrame"); f.getImage = Bind<ImageFn>(lib, "ftrScanGetImage");
      f.diodes = Bind<DiodesFn>(lib, "ftrScanSetDiodesStatus"); f.lastErr = Bind<LastErrFn>(lib, "ftrScanGetLastError");
      if (f.open == null || f.close == null || f.getSize == null || f.present == null || (f.getFrame == null && f.getImage == null)) {
        if (firstErr == null) firstErr = Msg.BadDll;
        continue;
      }
      return f;
    }
    code = "nodll"; error = firstErr ?? Msg.NoDll; return null;
  }

  uint LastError() { if (lastErr != null) { try { return lastErr(); } catch { } } return (uint)Marshal.GetLastWin32Error(); }

  // open and close the device; model "Futronic WxH" when it answers
  public bool Probe(out string model) {
    model = "";
    IntPtr h = open();
    if (h == IntPtr.Zero) return false;
    IntPtr sz = Marshal.AllocHGlobal(64);
    try {
      for (int i = 0; i < 64; i++) Marshal.WriteByte(sz, i, 0);
      if (getSize(h, sz) != 0) model = "Futronic " + Marshal.ReadInt32(sz, 0) + "x" + Marshal.ReadInt32(sz, 4);
      else model = "Futronic";
      return true;
    } finally { Marshal.FreeHGlobal(sz); try { close(h); } catch { } }
  }

  public Result Capture(int timeoutMs) {
    IntPtr h = open();
    if (h == IntPtr.Zero) return Result.Fail("nodevice", Msg.NoDevice);
    IntPtr sz = Marshal.AllocHGlobal(64), par = Marshal.AllocHGlobal(256), buf = IntPtr.Zero;
    try {
      for (int i = 0; i < 64; i++) Marshal.WriteByte(sz, i, 0);
      if (getSize(h, sz) == 0) return Result.Fail("error", String.Format(Msg.ScanError, LastError()));
      int w = Marshal.ReadInt32(sz, 0), hh = Marshal.ReadInt32(sz, 4), n = Marshal.ReadInt32(sz, 8);
      if (w <= 0 || hh <= 0 || w > 4096 || hh > 4096) return Result.Fail("error", String.Format(Msg.ScanError, "size"));
      if (n < w * hh) n = w * hh;
      buf = Marshal.AllocHGlobal(n);
      if (diodes != null) { try { diodes(h, 255, 0); } catch { } }
      DateTime end = DateTime.UtcNow.AddMilliseconds(timeoutMs);
      while (DateTime.UtcNow < end) {
        for (int i = 0; i < 256; i++) Marshal.WriteByte(par, i, 0);
        if (present(h, par) != 0) {
          int ok = getFrame != null ? getFrame(h, buf, par) : getImage(h, 4, buf);
          if (ok != 0) {
            Result r = new Result(); r.Ok = true; r.W = w; r.H = hh; r.Gray = new byte[w * hh];
            Marshal.Copy(buf, r.Gray, 0, w * hh); return r;
          }
        }
        uint e = LastError();
        if (e != 0 && e != ERROR_EMPTY && e != MOVABLE_FINGER && e != NO_FRAME) {
          if (e == 21 || e == 31 || e == 1167 || e == 6) return Result.Fail("nodevice", Msg.NoDevice);
          return Result.Fail("error", String.Format(Msg.ScanError, e));
        }
        Thread.Sleep(60);
      }
      return Result.Fail("timeout", Msg.Timeout);
    } finally {
      if (diodes != null) { try { diodes(h, 0, 0); } catch { } }
      if (buf != IntPtr.Zero) Marshal.FreeHGlobal(buf);
      Marshal.FreeHGlobal(sz); Marshal.FreeHGlobal(par);
      try { close(h); } catch { }
    }
  }
}

public class Req { public string Method, Path, Origin, Host; public bool HasOrigin; public string Body = ""; public int Bad; }

public class Server {
  readonly int port; readonly string[] origins; readonly string dllPath, helperDir, logPath; readonly bool mock; readonly int mockDelay;
  readonly object dev = new object(), logLock = new object();
  int busy; Ftr ftr; string model = "";

  public Server(int port, string[] origins, string dllPath, string helperDir, bool mock, int mockDelay, string logPath) {
    this.port = port; this.origins = origins ?? new string[0]; this.dllPath = dllPath ?? ""; this.helperDir = helperDir;
    this.mock = mock; this.mockDelay = Math.Max(0, mockDelay); this.logPath = logPath ?? "";
  }

  public int Run() {
    TcpListener l = new TcpListener(IPAddress.Loopback, port);
    try { l.Start(64); } catch (SocketException e) {
      Console.Error.WriteLine("impyar-fp: port " + port + " is in use (is the helper already running?): " + e.Message); return 2;
    }
    Console.WriteLine("impyar-fp listening on http://127.0.0.1:" + port + (mock ? " (mock: only for http://localhost / http://127.0.0.1 test pages)" : "") + " bits " + (IntPtr.Size * 8));
    Console.Out.Flush();
    while (true) {
      TcpClient c;
      try { c = l.AcceptTcpClient(); } catch { Thread.Sleep(50); continue; }
      ThreadPool.QueueUserWorkItem(delegate(object o) { Handle((TcpClient)o); }, c);
    }
  }

  // ---- origins ----
  // -Mock answers only a local test page (or a request without Origin); never the clinic sites
  public static bool LocalOrigin(string origin) {
    if (String.IsNullOrEmpty(origin)) return false;
    return Regex.IsMatch(origin.Trim().ToLowerInvariant(), "^http://(localhost|127[.]0[.]0[.]1)(:[0-9]{1,5})?$");
  }
  public bool Allowed(string origin) {
    if (String.IsNullOrEmpty(origin)) return false;
    string o = origin.Trim().ToLowerInvariant();
    foreach (string a0 in origins) {
      if (String.IsNullOrEmpty(a0)) continue;
      string a = a0.Trim().ToLowerInvariant().TrimEnd('/');
      if (a.EndsWith(":*")) {
        string pre = a.Substring(0, a.Length - 2);
        if (o == pre) return true;
        if (o.StartsWith(pre + ":") && Regex.IsMatch(o.Substring(pre.Length + 1), "^[0-9]{1,5}$")) return true;
      } else if (o == a) return true;
    }
    return false;
  }

  // ---- json ----
  public static string J(string s) {
    if (s == null) return "null";
    StringBuilder b = new StringBuilder("\"");
    foreach (char ch in s) {
      switch (ch) {
        case '"': b.Append("\\\""); break;
        case '\\': b.Append("\\\\"); break;
        case '\n': b.Append("\\n"); break;
        case '\r': b.Append("\\r"); break;
        case '\t': b.Append("\\t"); break;
        case '\b': b.Append("\\b"); break;
        case '\f': b.Append("\\f"); break;
        default: if (ch < 0x20) b.Append("\\u").Append(((int)ch).ToString("x4")); else b.Append(ch); break;
      }
    }
    return b.Append('"').ToString();
  }
  static string Fail(string code, string error) { return "{\"ok\":false,\"code\":" + J(code) + ",\"error\":" + J(error) + "}"; }

  // ---- http ----
  static int IndexOf(byte[] b, int n, byte[] pat) {
    for (int i = 0; i + pat.Length <= n; i++) { int k = 0; while (k < pat.Length && b[i + k] == pat[k]) k++; if (k == pat.Length) return i; }
    return -1;
  }

  Req Read(NetworkStream s) {
    byte[] buf = new byte[16384 + 65536 + 16]; int n = 0, hEnd = -1, sep = 4;
    byte[] crlf = new byte[] { 13, 10, 13, 10 }, lf = new byte[] { 10, 10 };
    while (true) {
      if (n >= 16384) { Req r = new Req(); r.Bad = 400; return r; }
      int k = s.Read(buf, n, 16384 - n);
      if (k <= 0) return null;
      n += k;
      hEnd = IndexOf(buf, n, crlf); sep = 4;
      if (hEnd < 0) { hEnd = IndexOf(buf, n, lf); sep = 2; }
      if (hEnd >= 0) break;
    }
    Req q = new Req();
    string head = Encoding.ASCII.GetString(buf, 0, hEnd);
    string[] lines = head.Replace("\r", "").Split('\n');
    string[] rl = lines[0].Split(' ');
    if (rl.Length != 3 || rl[0].Length == 0 || !rl[1].StartsWith("/") || !rl[2].StartsWith("HTTP/1.")) { q.Bad = 400; return q; }
    q.Method = rl[0]; q.Path = rl[1]; int qm = q.Path.IndexOf('?'); if (qm >= 0) q.Path = q.Path.Substring(0, qm);
    int len = 0;
    for (int i = 1; i < lines.Length; i++) {
      string ln = lines[i]; if (ln.Length == 0) continue;
      int c = ln.IndexOf(':'); if (c <= 0) { q.Bad = 400; return q; }
      string name = ln.Substring(0, c).Trim().ToLowerInvariant(), val = ln.Substring(c + 1).Trim();
      if (name == "origin") { q.Origin = val; q.HasOrigin = true; }
      else if (name == "host") q.Host = val;
      else if (name == "transfer-encoding") { q.Bad = 400; return q; }
      else if (name == "content-length") {
        long v; if (!Int64.TryParse(val, out v) || v < 0) { q.Bad = 400; return q; }
        if (v > 65536) { q.Bad = 413; return q; }
        len = (int)v;
      }
    }
    int have = n - (hEnd + sep);
    byte[] body = new byte[len];
    int copy = Math.Min(have, len); if (copy > 0) Array.Copy(buf, hEnd + sep, body, 0, copy);
    int got = copy;
    while (got < len) { int k = s.Read(body, got, len - got); if (k <= 0) { q.Bad = 400; return q; } got += k; }
    q.Body = Encoding.UTF8.GetString(body);
    return q;
  }

  static string Reason(int code) {
    switch (code) { case 200: return "OK"; case 204: return "No Content"; case 400: return "Bad Request"; case 403: return "Forbidden";
      case 404: return "Not Found"; case 405: return "Method Not Allowed"; case 413: return "Payload Too Large"; default: return "Internal Server Error"; }
  }

  static void Send(NetworkStream s, int code, string extra, string json) {
    byte[] body = json == null ? new byte[0] : Encoding.UTF8.GetBytes(json);
    StringBuilder h = new StringBuilder();
    h.Append("HTTP/1.1 ").Append(code).Append(' ').Append(Reason(code)).Append("\r\n");
    if (json != null) h.Append("Content-Type: application/json; charset=utf-8\r\n");
    h.Append("Content-Length: ").Append(body.Length).Append("\r\n");
    h.Append("Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n");
    if (extra != null) h.Append(extra);
    h.Append("\r\n");
    byte[] hb = Encoding.ASCII.GetBytes(h.ToString());
    s.Write(hb, 0, hb.Length); if (body.Length > 0) s.Write(body, 0, body.Length); s.Flush();
  }

  void Log(Req q, int code, string what) {
    if (logPath.Length == 0) return;
    try { lock (logLock) File.AppendAllText(logPath, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + (q == null ? "-" : q.Method + " " + q.Path + " origin=" + (q.Origin ?? "-")) + " " + code + " " + what + "\r\n", Encoding.UTF8); } catch { }
  }

  void Handle(TcpClient c) {
    Req q = null;
    try {
      using (c) {
        c.ReceiveTimeout = 5000; c.SendTimeout = 10000; c.NoDelay = true;
        NetworkStream s = c.GetStream();
        try { q = Read(s); } catch { return; }
        if (q == null) return;
        if (q.Bad != 0) { Send(s, q.Bad, null, Fail("error", q.Bad == 413 ? Msg.TooBig : Msg.BadRequest)); Log(q, q.Bad, "bad"); return; }
        string host = (q.Host ?? "").ToLowerInvariant();
        if (host != "127.0.0.1:" + port && host != "localhost:" + port) { Send(s, 403, null, Fail("error", Msg.Forbidden)); Log(q, 403, "host"); return; }
        if (q.HasOrigin && !Allowed(q.Origin)) { Send(s, 403, null, Fail("error", Msg.Forbidden)); Log(q, 403, "origin"); return; }
        string cors = q.HasOrigin ? "Access-Control-Allow-Origin: " + q.Origin.Trim() + "\r\nVary: Origin\r\n" : null;
        bool local = !q.HasOrigin || LocalOrigin(q.Origin);
        bool known = q.Path == "/status" || q.Path == "/capture";
        if (!known) { Send(s, 404, cors, Fail("error", Msg.NotFound)); Log(q, 404, ""); return; }
        if (q.Method == "OPTIONS") {
          Send(s, 204, (cors ?? "") + "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\nAccess-Control-Allow-Private-Network: true\r\nAccess-Control-Max-Age: 600\r\n", null);
          Log(q, 204, ""); return;
        }
        if (q.Path == "/status") {
          if (q.Method != "GET") { Send(s, 405, (cors ?? "") + "Allow: GET, OPTIONS\r\n", Fail("error", Msg.BadMethod)); Log(q, 405, ""); return; }
          string st = Status(local); Send(s, 200, cors, st); Log(q, 200, st.IndexOf("\"device\":true") >= 0 ? "device" : "nodevice"); return;
        }
        if (q.Method != "POST") { Send(s, 405, (cors ?? "") + "Allow: POST, OPTIONS\r\n", Fail("error", Msg.BadMethod)); Log(q, 405, ""); return; }
        int timeout = 15000;
        string b = q.Body.Trim();
        if (b.Length > 0) {
          if (!b.StartsWith("{") || !b.EndsWith("}")) { Send(s, 400, cors, Fail("error", Msg.BadRequest)); Log(q, 400, "body"); return; }
          if (b.IndexOf("\"timeout\"") >= 0) {
            Match m = Regex.Match(b, "\"timeout\"\\s*:\\s*([0-9]{1,9})(\\.[0-9]+)?\\s*[,}]");
            if (!m.Success) { Send(s, 400, cors, Fail("error", Msg.BadRequest)); Log(q, 400, "timeout"); return; }
            timeout = Math.Max(1000, Math.Min(120000, Int32.Parse(m.Groups[1].Value)));
          }
        }
        string res = Capture(timeout, local);
        Send(s, 200, cors, res);
        Match cm = Regex.Match(res, "\"code\":\"([a-z]+)\""); Log(q, 200, cm.Success ? cm.Groups[1].Value : "captured");
      }
    } catch (Exception e) { Log(q, 500, e.GetType().Name); }
  }

  // ---- device ----
  string Status(bool local) {
    if (mock && !local) return StatusJson(false, "mock", Msg.MockLocal);
    if (mock) return "{\"ok\":true,\"app\":\"impyar-fp\",\"v\":1,\"device\":true,\"model\":\"mock\"}";
    if (Thread.VolatileRead(ref busy) == 1) return StatusJson(true, model, null);
    lock (dev) {
      string code, err;
      if (ftr == null) { ftr = Ftr.Load(dllPath, helperDir, out code, out err); if (ftr == null) return StatusJson(false, "", err); }
      string m;
      try { if (ftr.Probe(out m)) { model = m; return StatusJson(true, m, null); } } catch { }
      return StatusJson(false, "", Msg.NoDevice);
    }
  }
  static string StatusJson(bool device, string model, string error) {
    return "{\"ok\":true,\"app\":\"impyar-fp\",\"v\":1,\"device\":" + (device ? "true" : "false") + ",\"model\":" + J(model ?? "") + (device ? "" : ",\"error\":" + J(error ?? Msg.NoDevice)) + "}";
  }

  string Capture(int timeout, bool local) {
    if (mock && !local) return Fail("error", Msg.MockLocal);
    if (Interlocked.CompareExchange(ref busy, 1, 0) != 0) return Fail("busy", Msg.Busy);
    try {
      Result r;
      if (mock) { Thread.Sleep(mockDelay); r = Synth(); }
      else lock (dev) {
        string code, err;
        if (ftr == null) ftr = Ftr.Load(dllPath, helperDir, out code, out err); else { code = null; err = null; }
        if (ftr == null) return Fail(code, err);
        try { r = ftr.Capture(timeout); } catch (Exception e) { r = Result.Fail("error", Msg.Error); Console.Error.WriteLine("impyar-fp: " + e.Message); }
      }
      if (!r.Ok) return Fail(r.Code, r.Error);
      object q = Quality(r.Gray, r.W, r.H);
      return "{\"ok\":true,\"png\":" + J("data:image/png;base64," + Convert.ToBase64String(Png(r.Gray, r.W, r.H))) + ",\"w\":" + r.W + ",\"h\":" + r.H + ",\"q\":" + (q == null ? "null" : q.ToString()) + "}";
    } catch (Exception e) { Console.Error.WriteLine("impyar-fp: " + e.Message); return Fail("error", Msg.Error); }
    finally { Interlocked.Exchange(ref busy, 0); }
  }

  // 8-bit grayscale -> PNG, native size, nothing cropped
  public static byte[] Png(byte[] gray, int w, int h) {
    using (Bitmap bmp = new Bitmap(w, h, PixelFormat.Format8bppIndexed)) {
      ColorPalette pal = bmp.Palette;
      for (int i = 0; i < 256; i++) pal.Entries[i] = Color.FromArgb(i, i, i);
      bmp.Palette = pal;
      BitmapData d = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format8bppIndexed);
      try { for (int y = 0; y < h; y++) Marshal.Copy(gray, y * w, IntPtr.Add(d.Scan0, y * d.Stride), w); }
      finally { bmp.UnlockBits(d); }
      using (MemoryStream ms = new MemoryStream()) { bmp.Save(ms, ImageFormat.Png); return ms.ToArray(); }
    }
  }

  // rough quality 0-100: ridge contrast (standard deviation) x finger coverage (dark share); null when the frame is empty
  public static object Quality(byte[] g, int w, int h) {
    if (g == null || g.Length == 0) return null;
    double sum = 0, sq = 0; long dark = 0;
    for (int i = 0; i < g.Length; i++) { double v = g[i]; sum += v; sq += v * v; if (v < 160) dark++; }
    double n = g.Length, mean = sum / n, sd = Math.Sqrt(Math.Max(0, sq / n - mean * mean)), cov = dark / n;
    int q = (int)Math.Round(100 * Math.Min(1, sd / 55) * Math.Min(1, cov / 0.35));
    return Math.Max(0, Math.Min(100, q));
  }

  // synthetic fingerprint-like frame for -Mock (320 x 480 like FS80H / FS88H): whorl ridges in an oval, white around it
  public static Result Synth() {
    int w = 320, h = 480; byte[] g = new byte[w * h]; uint seed = 12345;
    double cx = 160, cy = 250, rx = 125, ry = 195;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      seed = seed * 1103515245 + 12345; double noise = ((seed >> 16) & 0xff) / 255.0 - 0.5;
      double dx = (x - cx) / rx, dy = (y - cy) / ry, e = dx * dx + dy * dy, v = 245 + noise * 10;
      if (e < 1) {
        double r = Math.Sqrt((x - cx) * (x - cx) + (y - cy + 30) * (y - cy + 30) * 0.7), a = Math.Atan2(y - cy, x - cx);
        double ridge = Math.Cos(2 * Math.PI * r / 7.5 + 2.4 * Math.Sin(2 * a) * Math.Min(1, r / 70) + 3 * Math.Sin(x / 55.0) * Math.Sin(y / 70.0) + noise * 0.5);
        double fade = Math.Min(1, (1 - e) * 4);
        v = 245 - fade * (110 + 100 * ridge) * 0.95;
      }
      g[y * w + x] = (byte)Math.Max(0, Math.Min(255, Math.Round(v)));
    }
    Result res = new Result(); res.Ok = true; res.W = w; res.H = h; res.Gray = g; return res;
  }
}
}
'@

if (-not ('ImpyarFp.Server' -as [type])) { Add-Type -TypeDefinition $src -ReferencedAssemblies System.Drawing }
$srv = New-Object ImpyarFp.Server($p, [string[]]$origins, $dll, $here, $mockOn, $delay, $logPath)
exit $srv.Run()
