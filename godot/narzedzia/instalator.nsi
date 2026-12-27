; Instalator gry Little City: San Ventura dla Windows.
; makensis -DWERSJA=0.2.0 -DPLIKI=<folder z exe i pck> -DIKONA=<ikona.ico> -DWYJSCIE=<plik.exe> instalator.nsi
; Instaluje tylko dla obecnego użytkownika, więc nie pyta o hasło administratora.
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!include MUI2.nsh
!include FileFunc.nsh
!include x64.nsh
!define NAZWA "Little City: San Ventura"
!define KLUCZ "Software\Microsoft\Windows\CurrentVersion\Uninstall\LittleCitySanVentura"
Name "${NAZWA}"
OutFile "${WYJSCIE}"
InstallDir "$LOCALAPPDATA\Programs\LittleCity"
InstallDirRegKey HKCU "Software\LittleCitySanVentura" "Katalog"
RequestExecutionLevel user
BrandingText "${NAZWA} ${WERSJA}"
VIProductVersion "${WERSJA}.0"
VIAddVersionKey /LANG=1045 "ProductName" "${NAZWA}"
VIAddVersionKey /LANG=1045 "FileDescription" "Instalator gry Little City"
VIAddVersionKey /LANG=1045 "FileVersion" "${WERSJA}"
VIAddVersionKey /LANG=1045 "ProductVersion" "${WERSJA}"
VIAddVersionKey /LANG=1045 "LegalCopyright" "Little City: San Ventura"
!define MUI_ICON "${IKONA}"
!define MUI_UNICON "${IKONA}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Little City: San Ventura ${WERSJA}"
!define MUI_WELCOMEPAGE_TEXT "Ten program zainstaluje grę na komputerze.$\r$\n$\r$\nGra działa bez internetu. Zapisy zostają po aktualizacji do nowszej wersji.$\r$\n$\r$\nKliknij Dalej."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\LittleCity.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Uruchom grę"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Polish"

!macro ZAMKNIJ_GRE
  ; pliku działającej gry nie da się podmienić, dlatego instalator prosi o jej zamknięcie
  ${Do}
    ${IfNot} ${FileExists} "$INSTDIR\LittleCity.exe"
      ${ExitDo}
    ${EndIf}
    ClearErrors
    FileOpen $0 "$INSTDIR\LittleCity.exe" a
    ${IfNot} ${Errors}
      FileClose $0
      ${ExitDo}
    ${EndIf}
    IfSilent +2
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Gra jest włączona. Zamknij ją i kliknij Ponów próbę." IDRETRY +2
    Abort
  ${Loop}
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "Gra potrzebuje 64-bitowego systemu Windows 10 albo nowszego." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section "Gra (wymagana)" SEK_GRA
  SectionIn RO
  !insertmacro ZAMKNIJ_GRE
  SetOutPath "$INSTDIR"
  File "${PLIKI}/LittleCity.exe"
  File "${PLIKI}/LittleCity.pck"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"
  CreateDirectory "$SMPROGRAMS\Little City San Ventura"
  CreateShortcut "$SMPROGRAMS\Little City San Ventura\Little City San Ventura.lnk" "$INSTDIR\LittleCity.exe"
  CreateShortcut "$SMPROGRAMS\Little City San Ventura\Odinstaluj.lnk" "$INSTDIR\Odinstaluj.exe"
  WriteRegStr HKCU "Software\LittleCitySanVentura" "Katalog" "$INSTDIR"
  WriteRegStr HKCU "${KLUCZ}" "DisplayName" "${NAZWA}"
  WriteRegStr HKCU "${KLUCZ}" "DisplayVersion" "${WERSJA}"
  WriteRegStr HKCU "${KLUCZ}" "DisplayIcon" "$INSTDIR\LittleCity.exe"
  WriteRegStr HKCU "${KLUCZ}" "Publisher" "${NAZWA}"
  WriteRegStr HKCU "${KLUCZ}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KLUCZ}" "UninstallString" '"$INSTDIR\Odinstaluj.exe"'
  WriteRegStr HKCU "${KLUCZ}" "QuietUninstallString" '"$INSTDIR\Odinstaluj.exe" /S'
  WriteRegDWORD HKCU "${KLUCZ}" "NoModify" 1
  WriteRegDWORD HKCU "${KLUCZ}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${KLUCZ}" "EstimatedSize" "$0"
SectionEnd

Section "Ikona na pulpicie" SEK_PULPIT
  CreateShortcut "$DESKTOP\Little City San Ventura.lnk" "$INSTDIR\LittleCity.exe"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SEK_GRA} "Pliki gry."
  !insertmacro MUI_DESCRIPTION_TEXT ${SEK_PULPIT} "Skrót do gry na pulpicie."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; Odinstalowanie usuwa tylko pliki z listy, więc nie ruszy niczego innego w tym katalogu. Zapisy gry zostają w %APPDATA%\Godot\app_userdata.
Section "Uninstall"
  !insertmacro ZAMKNIJ_GRE
  Delete "$INSTDIR\LittleCity.exe"
  Delete "$INSTDIR\LittleCity.pck"
  Delete "$INSTDIR\Odinstaluj.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Little City San Ventura\Little City San Ventura.lnk"
  Delete "$SMPROGRAMS\Little City San Ventura\Odinstaluj.lnk"
  RMDir "$SMPROGRAMS\Little City San Ventura"
  Delete "$DESKTOP\Little City San Ventura.lnk"
  DeleteRegKey HKCU "${KLUCZ}"
  DeleteRegKey HKCU "Software\LittleCitySanVentura"
SectionEnd
