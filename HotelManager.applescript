on run
  set launchScript to (POSIX path of (path to home folder)) & "Desktop/dad/launch-hotel.sh"
  do shell script "bash " & quoted form of launchScript & " &> /dev/null &"
end run
