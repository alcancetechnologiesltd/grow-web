#!/bin/bash

echo "Pulling latest code..."
git pull

echo "Installing dependencies..."
npm install

echo "Building the app..."
npm run build

echo "Stopping existing pm2 service 'be'..."
pm2 stop be || true

echo "Deleting previous pm2 service 'be'..."
pm2 delete be || true

echo "Starting app with pm2 as 'be' using npm run start..."
pm2 start npm --name be -- run start

echo "Showing pm2 logs for 'be'..."
pm2 logs be