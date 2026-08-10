#!/bin/bash

# Hotel Manager - One Click Launcher
# This script starts Docker (if needed), starts the hotel container, and opens the browser.

APP_NAME="Hotel Manager"
COMPOSE_DIR="$HOME/Desktop/dad"
URL="http://localhost:3000"

# Function to show a macOS notification
notify() {
  osascript -e "display notification \"$1\" with title \"$APP_NAME\""
}

# 1. Check if Docker Desktop is running, if not start it
if ! docker info &>/dev/null; then
  notify "Starting Docker Desktop... Please wait."
  open -a "Docker"
  # Wait for Docker to be ready (up to 120 seconds)
  echo "Waiting for Docker to start..."
  for i in $(seq 1 120); do
    if docker info &>/dev/null; then
      break
    fi
    sleep 1
  done
  if ! docker info &>/dev/null; then
    osascript -e 'display dialog "Docker Desktop failed to start. Please open Docker Desktop manually and try again." with title "Hotel Manager" buttons {"OK"} default button "OK" with icon stop'
    exit 1
  fi
  sleep 2
fi

# 2. Start the hotel container
cd "$COMPOSE_DIR" || {
  osascript -e 'display dialog "Could not find the Hotel Manager app folder at '"$COMPOSE_DIR"'. Please check the path." with title "Hotel Manager" buttons {"OK"} default button "OK" with icon stop'
  exit 1
}

notify "Starting Hotel Manager..."
docker-compose up -d 2>/dev/null

# 3. Wait for the app to be ready (up to 30 seconds)
echo "Waiting for app to be ready..."
for i in $(seq 1 30); do
  if curl -s -o /dev/null -w "%{http_code}" "$URL" 2>/dev/null | grep -q "200\|302\|301"; then
    break
  fi
  sleep 1
done

# 4. Open the browser
sleep 1
open "$URL"
notify "Hotel Manager is ready!"
