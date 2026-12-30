Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class JayaOtpSession {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public struct Info {
    public int State;
    public uint SessionId, IncomingBytes, OutgoingBytes, IncomingFrames, OutgoingFrames, IncomingCompressedBytes, OutgoingCompressedBytes;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=32)] public string Station;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=17)] public string Domain;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst=21)] public string User;
    public long ConnectTime, DisconnectTime, LastInputTime, LogonTime, CurrentTime;
  }
  [DllImport("Wtsapi32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
  static extern bool WTSQuerySessionInformation(IntPtr server, int sessionId, int infoClass, out IntPtr buffer, out int bytes);
  [DllImport("Wtsapi32.dll")] static extern void WTSFreeMemory(IntPtr buffer);
  public static Info Read(int sessionId) {
    IntPtr buffer; int bytes;
    if (!WTSQuerySessionInformation(IntPtr.Zero, sessionId, 24, out buffer, out bytes)) throw new Exception("Session unavailable");
    try {
      if(bytes < Marshal.SizeOf(typeof(Info))) throw new Exception("Unsupported session information");
      return (Info)Marshal.PtrToStructure(buffer, typeof(Info));
    } finally { WTSFreeMemory(buffer); }
  }
}
'@
