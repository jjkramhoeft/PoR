@echo off
rem Starts Pool of Radiance (C64 EasyFlash cartridge) in VICE with the save disk in drive 8.
rem Sound is forced on at 80% volume through DirectSound, in case a saved vice.ini turned it off.
cd /d "%~dp0"
start "" "GTK3VICE-3.9-win64\bin\x64sc.exe" -sound -sounddev dx -soundvolume 80 -8 "por-saves.d64" -cartcrt "Pool_of_Radiance-EF-[n0].crt"
