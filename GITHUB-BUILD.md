# FreshPlate Windows cloud build

No local Visual Studio, Flutter, Node.js or Inno Setup installation is required to build using GitHub Actions. Use VS Code and Git (or GitHub Desktop) to publish this extracted source folder to a new private GitHub repository. Do not upload only the ZIP. Confirm `.github/workflows/build-windows.yml` and `pubspec.yaml` are at the repository root.

On GitHub, open Actions > Build FreshPlate Windows > Run workflow > Run workflow. The manually triggered workflow installs Flutter and Node, uses the Windows runner's C++ toolchain and Inno Setup, runs the existing tests/build script, and uploads the installer and portable release. Open the completed run and download FreshPlate-Windows-Installer under Artifacts. Extract it, then launch FreshPlate-Setup.exe. The portable artifact is optional. Artifacts expire after seven days. Private repositories have usage quotas; check billing before running repeatedly.

Do not upload Firebase keys, local database files, real customer data or passwords. The cloud build does not require Firebase credentials. Configure Firebase only after installation, as described in README.md. The local demo uses SQLite, normally on D:\FreshPlate\Database\freshplate.db.

This workflow has been prepared but not executed on GitHub; the first build may expose compiler or dependency errors. Open the failed job and copy the actual error if that happens. The generated installer is unsigned and the target PC may need the Microsoft Visual C++ x64 redistributable. See README.md for all project limitations.
