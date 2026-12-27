; Instalator gry LITTLE CITY: SAN VENTURA dla Windows (katalog, plik .exe i wpisy mają starą nazwę Wonderdoodle, żeby nowa wersja zastąpiła starą). Buduje go skrypt pc/buduj.mjs (makensis działa też na Linuksie).
; Instaluje tylko dla obecnego użytkownika, więc nie pyta o hasło administratora.
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!include MUI2.nsh
!include FileFunc.nsh
!include x64.nsh
!define NAZWA "LITTLE CITY: SAN VENTURA"
!define SKROT "LITTLE CITY - SAN VENTURA"
!define KLUCZ "Software\Microsoft\Windows\CurrentVersion\Uninstall\Wonderdoodle"
Name "${NAZWA}"
OutFile "${WYJSCIE}"
InstallDir "$LOCALAPPDATA\Programs\Wonderdoodle"
InstallDirRegKey HKCU "Software\Wonderdoodle" "Katalog"
RequestExecutionLevel user
BrandingText "${NAZWA} ${WERSJA}"
VIProductVersion "${WERSJA}.0"
VIAddVersionKey /LANG=1045 "ProductName" "${NAZWA}"
VIAddVersionKey /LANG=1045 "FileDescription" "Instalator gry ${NAZWA}"
VIAddVersionKey /LANG=1045 "FileVersion" "${WERSJA}"
VIAddVersionKey /LANG=1045 "ProductVersion" "${WERSJA}"
VIAddVersionKey /LANG=1045 "LegalCopyright" "${NAZWA}"
!define MUI_ICON "${IKONA}"
!define MUI_UNICON "${IKONA}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "${NAZWA} ${WERSJA}"
!define MUI_WELCOMEPAGE_TEXT "Ten program zainstaluje grę na komputerze.$\r$\n$\r$\nGra działa bez internetu. Zapisy zostają po aktualizacji do nowszej wersji.$\r$\n$\r$\nKliknij Dalej."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Wonderdoodle.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Uruchom grę"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Polish"

!macro ZAMKNIJ_GRE
  ; pliku działającej gry nie da się podmienić, dlatego instalator prosi o jej zamknięcie
  ${Do}
    ${IfNot} ${FileExists} "$INSTDIR\Wonderdoodle.exe"
      ${ExitDo}
    ${EndIf}
    ClearErrors
    FileOpen $0 "$INSTDIR\Wonderdoodle.exe" a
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
  !include "${LISTA}/instaluj.nsh"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"
  ; skróty z poprzednich wersji znikają, gra ma nową nazwę
  Delete "$SMPROGRAMS\Wonderdoodle\Wonderdoodle.lnk"
  Delete "$SMPROGRAMS\Wonderdoodle\Odinstaluj.lnk"
  RMDir "$SMPROGRAMS\Wonderdoodle"
  CreateDirectory "$SMPROGRAMS\${SKROT}"
  CreateShortcut "$SMPROGRAMS\${SKROT}\${SKROT}.lnk" "$INSTDIR\Wonderdoodle.exe"
  CreateShortcut "$SMPROGRAMS\${SKROT}\Odinstaluj.lnk" "$INSTDIR\Odinstaluj.exe"
  WriteRegStr HKCU "Software\Wonderdoodle" "Katalog" "$INSTDIR"
  WriteRegStr HKCU "${KLUCZ}" "DisplayName" "${NAZWA}"
  WriteRegStr HKCU "${KLUCZ}" "DisplayVersion" "${WERSJA}"
  WriteRegStr HKCU "${KLUCZ}" "DisplayIcon" "$INSTDIR\Wonderdoodle.exe"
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
  Delete "$DESKTOP\Wonderdoodle.lnk"
  CreateShortcut "$DESKTOP\${SKROT}.lnk" "$INSTDIR\Wonderdoodle.exe"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SEK_GRA} "Pliki gry."
  !insertmacro MUI_DESCRIPTION_TEXT ${SEK_PULPIT} "Skrót do gry na pulpicie."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; Odinstalowanie usuwa tylko pliki z listy, więc nie ruszy niczego innego w tym katalogu. Zapisy gry zostają w %APPDATA%\Wonderdoodle.
Section "Uninstall"
  !insertmacro ZAMKNIJ_GRE
  !include "${LISTA}/usun.nsh"
  Delete "$INSTDIR\Odinstaluj.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\${SKROT}\${SKROT}.lnk"
  Delete "$SMPROGRAMS\${SKROT}\Odinstaluj.lnk"
  RMDir "$SMPROGRAMS\${SKROT}"
  Delete "$DESKTOP\${SKROT}.lnk"
  DeleteRegKey HKCU "${KLUCZ}"
  DeleteRegKey HKCU "Software\Wonderdoodle"
SectionEnd
