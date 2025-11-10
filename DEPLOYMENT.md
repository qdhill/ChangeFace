# Yatzy Project - Render Deployment Guide

## Overview
This document describes how to deploy the Yatzy project to Render platform.

## Prerequisites
- Git repository pushed to GitHub/GitLab
- Render.com account
- Baidu AipFace SDK credentials (optional, for face detection features)

## Deployment Steps

### 1. Connect Your Repository
1. Go to [render.com](https://render.com)
2. Sign in to your account
3. Click "New +" button
4. Select "Web Service"
5. Connect your GitHub/GitLab repository
6. Select the repository containing this project

### 2. Configure the Web Service
The project includes a `render.yaml` file that automatically configures:
- **Runtime**: Node.js
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `NODE_ENV`: production
  - `PORT`: 3000
  - `BAIDU_APP_ID` (optional)
  - `BAIDU_API_KEY` (optional)
  - `BAIDU_SECRET_KEY` (optional)

### 3. Set Environment Variables
1. In the Render dashboard, go to the service settings
2. Add environment variables:
   - If using Baidu AipFace SDK, add your credentials:
     - `BAIDU_APP_ID`: Your Baidu APP ID
     - `BAIDU_API_KEY`: Your Baidu API Key
     - `BAIDU_SECRET_KEY`: Your Baidu Secret Key
   - Otherwise, leave them blank (default test credentials will be used)

### 4. Deploy
1. Create a new Web Service with the connected repository
2. Render will automatically build and deploy
3. Once deployed, you'll receive a temporary domain URL

## Features

### ✅ Image Upload & Face Detection
- Upload images via the web interface
- Baidu AipFace SDK detects faces and returns coordinates
- Client-side canvas compositing overlays military uniform

### ✅ Socket.io Multiplayer
- Real-time connection status
- Player name entry on connection
- Live player list update
- Support for multiplayer game moves

### ✅ Static Assets
- CSS stylesheets (Bootstrap, custom styles)
- JavaScript libraries (jQuery, Socket.io client)
- Images (jz.png, 1.jpg)

### ✅ EJS Templates
- Dynamic template rendering
- Error page handling
- Responsive layout

## Project Structure
```
.
├── bin/www                  # Server entry point with Socket.io setup
├── app.js                   # Express app configuration
├── routes/
│   ├── index.js            # Main routes including face detection
│   └── users.js            # User routes
├── views/
│   ├── index.ejs           # Main page with Socket.io
│   └── error.ejs           # Error page
├── public/
│   ├── stylesheets/        # CSS files
│   ├── images/             # Static images
│   └── files/              # Uploaded files directory
├── .env.example            # Environment variable template
├── render.yaml             # Render deployment config
└── package.json            # Dependencies including Socket.io

```

## Testing Deployment

### 1. Access the Application
- Navigate to the temporary Render domain
- The home page should load with the title "Express"

### 2. Test Static Resources
- Images should display correctly on the canvas
- CSS styling should be applied
- jQuery should load from CDN

### 3. Test Socket.io Connection
- Open browser console (F12)
- You should see "Socket.io connected" message
- You may be prompted to enter a player name
- Multiplayer status section should appear

### 4. Test Face Detection (requires valid credentials)
- Upload an image with a face
- Face detection should process and overlay on uniform image

## Troubleshooting

### Port Issues
The application listens on the PORT environment variable (default 3000). Render automatically handles port allocation.

### Socket.io Connection Issues
- Ensure CORS is enabled in render.yaml
- Check browser console for errors
- Verify socket.io library is loaded

### Face Detection Not Working
- Check Baidu API credentials in environment variables
- Verify credentials have face detection API enabled
- Check browser console for API errors

### Static Assets Not Loading
- Verify public directory structure is correct
- Check that CSS and images exist in public/ directory
- Clear browser cache and reload

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| NODE_ENV | No | Set to "production" for deployment |
| PORT | No | Server port (default: 3000) |
| BAIDU_APP_ID | No | Baidu AI Platform APP ID |
| BAIDU_API_KEY | No | Baidu AI Platform API Key |
| BAIDU_SECRET_KEY | No | Baidu AI Platform Secret Key |

## Support
For issues or questions:
1. Check the console logs in Render dashboard
2. Review browser console for client-side errors
3. Verify all environment variables are set correctly

## Local Development

To run locally:
```bash
# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env with your Baidu credentials (optional)
nano .env

# Start the server
npm start

# Visit http://localhost:3000
```

## Production Deployment Status
- ✅ Build configuration complete
- ✅ Environment variables configured
- ✅ Socket.io integrated
- ✅ Static assets configured
- ✅ EJS templates configured
- ✅ Ready for production deployment
