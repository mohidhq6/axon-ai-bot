#!/bin/bash
# Simple start script
if [ ! -f .env ]; then
  echo "Please copy .env.example to .env and update variables."
  exit 1
fi
node index.js
