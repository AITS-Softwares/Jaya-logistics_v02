# JAYA temporary folder access

Server-specific package for WIN-JEG9CCSOG0R and local account JayaAdmin, SID
S-1-5-21-4275919169-3457977409-912786251-1001. Do not deploy to another server/account without review.

## Behavior

Default sender: it.jayagroup@gmail.com. Default recipient: anurajsingh2132@gmail.com.
OTP expires after five minutes, with five verification attempts and three send
attempts per fifteen minutes. Sender and recipient are editable by the administrator.

An accepted code grants read/execute (including copy), never Modify, to:

- E:\Jaya\Attachments
- D:\Jaya\MongoDB\data
- D:\Jaya\MongoDB\logs

During the same access window, E:\Jaya, D:\Jaya and D:\Jaya\MongoDB
also receive read/execute permission for THIS FOLDER ONLY, with no inheritance.
This permits normal Explorer navigation without granting access to unrelated
files or folders. Existing drive-root permissions are not changed. Parent
listing can expose sibling names, but does not grant access to their contents.
Parent grants are removed by both the worker and independent guard on expiry.

For an existing installation, extract the updated package into a separate
administrator-controlled folder and run Update-Browsing.ps1 elevated. Do not
rerun Install.ps1. The updater revokes existing windows, backs up the old
worker/guard, replaces those two scripts, retains email settings, and restarts
the tasks. Request a new OTP and test browsing, sign-out and expiry on the server.

Grants apply to the Windows account, including other sessions of the same account.
The granting session's sign-out or a thirty-minute expiry revokes grants. RDP
disconnect does not revoke them. The worker checks every two seconds, subject to
SMTP/network and ACL-operation delays. An independent guard checks every minute.
This is polling cleanup, not an instantaneous kernel-level revocation guarantee.
Copied files and previously opened handles cannot reliably be recalled.

Scripts and SMTP secrets are restricted to SYSTEM and administrators. The app
password is protected by machine DPAPI plus these NTFS permissions. Machine DPAPI
alone is not protection against another account if the encrypted file is exposed.
The worker runs as SYSTEM: administrator-writable scripts must never be made
writable by JayaAdmin. The ordinary user can write only to the request directory
and read the response and client script. Email compromise compromises OTP access.

## Installation

Extract the package into C:\Apps\JayaFolderOTP-Setup, using the administrator account.
Use a new Gmail app password; never put credentials in the scripts or chat.
Run in elevated Windows PowerShell:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Apps\JayaFolderOTP-Setup\Install.ps1"

Accept defaults for sender/recipient by pressing Enter. Enter the app password at
the hidden prompt. Never select Run as administrator for the client shortcut.

Check tasks:

    Get-ScheduledTask -TaskName "JayaFolderOTP*" | Select-Object TaskName,State | Format-Table

JayaFolderOTP should be Running. The Guard is normally Ready between runs.
If startup fails, inspect the scheduled task's last result and the administrator-only
C:\ProgramData\JayaFolderOTP\audit.log. Do not consider installation complete until
the actual server tests below pass. No production server or Gmail test was performed
by the package author.

## Server acceptance checks

1. Before requesting an OTP, JayaAdmin cannot open any of the three protected paths.
2. JayaAdmin cannot read config.json or modify Worker.ps1/Guard.ps1/Session.ps1/Client.ps1.
3. In the JayaAdmin RDP session, use the public desktop shortcut JAYA Folder Access.
4. Confirm email arrives at the configured recipient. A wrong code must not grant access.
5. Submit a new OTP and verify it. Open and copy a harmless test attachment; verify
   creating, editing, renaming and deleting files remains denied. Do not change live
   database files or use a copy of running MongoDB files as a backup.
6. Sign out of Windows using Start > account > Sign out (not RDP disconnect). From
   Administrator, inspect all three ACLs to confirm the explicit JayaAdmin rule is
   removed. Repeat sign-in and confirm protected folders are denied again.
7. Verify thirty-minute expiry and independent guard cleanup before client handover.
8. Verify app attachment upload/download and MongoDB service health throughout.

## Change email addresses or app password

Run as Administrator:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\JayaFolderOTP\Configure.ps1"

Enter both desired addresses. Blank addresses select the documented defaults.
Blank app password retains the previous secret only when the sender is unchanged.
A different sender needs that sender's app password. Reconfiguration restarts the
worker and revokes previous grants. Only Gmail SMTP over TLS, port 587, is supported.

## Disable and revoke access

Run as Administrator:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\JayaFolderOTP\Disable.ps1"

This removes JayaAdmin's explicit rules on the protected roots and disables both
tasks. It preserves app, MongoDB, SYSTEM and administrator entries. Initial ACL
backups are retained in the protected installation directory. Do not restore a
whole ACL backup over newer service permissions without reviewing the difference.

## Limits

Custom operational tooling requires server validation and maintenance. This is not
Windows logon MFA, disk encryption or per-open Explorer authentication. Administrators
can change the policy. No protection against kernel or administrator compromise is
claimed. Access does not prevent exporting/copying data, and grants to a Windows
account also apply to programs running under that account. Child folders with
protected inheritance need separate review; the installer does not reset their ACLs.
Use a real MongoDB backup process, rather than a live data-folder copy.
