[Setup]
AppId={{E487C26E-32A2-4DC5-9C5A-6830466E367A}
AppName=FreshPlate Desktop
AppVersion=4.0.0
AppPublisher=FreshPlate
DefaultDirName={localappdata}\Programs\FreshPlate
DefaultGroupName=FreshPlate
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=FreshPlate-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\freshplate_desktop.exe
CloseApplications=yes
[Files]
Source: "..\dist\app\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; Flags: unchecked
[Icons]
Name: "{group}\FreshPlate Desktop"; Filename: "{app}\freshplate_desktop.exe"
Name: "{autodesktop}\FreshPlate"; Filename: "{app}\freshplate_desktop.exe"; Tasks: desktopicon
[Run]
Filename: "{app}\freshplate_desktop.exe"; Description: "Launch FreshPlate Desktop"; Flags: nowait postinstall skipifsilent
; No data directory deletion: D:\FreshPlate and %LOCALAPPDATA%\FreshPlate survive uninstall.
