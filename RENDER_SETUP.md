# Render Deployment Setup Instructions

## Quick Start

This project has been fully configured for deployment on Render. Follow the steps below to deploy your Yatzy application.

## Step 1: Prepare Your Repository

Ensure your project is pushed to GitHub or GitLab with the following configuration files:
- `render.yaml` - Render deployment configuration
- `.env.example` - Environment variable template
- `package.json` - Updated with Socket.io and required dependencies
- `.gitignore` - Configured to exclude .env files

All these files are included in this repository.

## Step 2: Connect to Render

1. Go to [render.com](https://render.com) and sign in (or create an account)
2. Click the "New +" button in the top-right corner
3. Select "Web Service" from the dropdown menu

## Step 3: Connect Your Repository

1. Select your repository source (GitHub or GitLab)
2. Authorize Render to access your account
3. Search for your repository name
4. Select the repository containing this project
5. Choose the branch: `feature/deploy-render-yatzy-full` (or your target branch)

## Step 4: Configure the Service

Render will automatically read `render.yaml` and configure:
- **Name**: yatzy-app (customize if desired)
- **Runtime**: Node
- **Build Command**: npm install
- **Start Command**: npm start
- **Plan**: Free (Render will automatically provision)

## Step 5: Add Environment Variables (Optional)

If you want to use face detection features with real Baidu API credentials:

1. In the Render dashboard, go to Environment
2. Add the following variables:
   ```
   BAIDU_APP_ID = your_app_id
   BAIDU_API_KEY = your_api_key
   BAIDU_SECRET_KEY = your_secret_key
   ```

3. Leave blank to use default test credentials

## Step 6: Deploy

1. Click "Create Web Service"
2. Render will automatically:
   - Build the project (npm install)
   - Start the application (npm start)
   - Generate a temporary domain URL

## Step 7: Access Your Application

Once deployment is complete:
- Render will display your application URL (e.g., `https://yatzy-app.render.com`)
- Click the link to access your application
- The homepage should load with the image upload form and Socket.io status

## Features Deployed

### ✅ Web Server
- Express.js running on dynamic PORT
- Listens on all network interfaces
- Automatic HTTPS via Render

### ✅ Static Assets
- CSS stylesheets loaded from `/public/stylesheets/`
- JavaScript libraries (jQuery, Socket.io client)
- Images (military uniform, sample photos)
- All accessible via `/` root route

### ✅ Dynamic Pages
- EJS template rendering for home page
- Error page handling
- 404 error handling

### ✅ File Upload
- Form accepts image files
- Images processed by Baidu AipFace SDK
- Face detection coordinates returned to client
- Canvas overlay compositing on client-side

### ✅ Real-time Multiplayer
- Socket.io connection on page load
- Player name prompt on connection
- Real-time player list update
- Support for game moves broadcast

## Testing the Deployment

### Test 1: Page Load
```
Expected: Homepage loads with "Express" title and upload form
```

### Test 2: Static Resources
```
Expected: 
- CSS styling applied
- jQuery functions work
- Socket.io library loads
```

### Test 3: Socket.io Connection
```
Console Output:
"Socket.io connected"
Optional prompt for player name
Multiplayer status section appears
```

### Test 4: Image Upload (Optional)
```
Steps:
1. Click "submit" button (or "Choose File" to select an image)
2. Upload an image with a face
3. Face detection processes
4. Result overlays on military uniform canvas
```

## Monitoring Your Application

In the Render Dashboard:

1. **Logs**: View real-time server logs
2. **Metrics**: Monitor CPU, memory, and bandwidth usage
3. **Deploys**: View deployment history
4. **Events**: Track service events and restarts

## Common Issues and Solutions

### Issue: Port Binding Error
**Solution**: Render automatically handles port allocation. Check logs for actual errors.

### Issue: Socket.io Connection Fails
**Solution**: 
- Clear browser cache
- Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Check browser console for errors
- Verify CORS is enabled in render.yaml

### Issue: Static Assets Return 404
**Solution**:
- Verify files exist in `public/` directory
- Check file paths in HTML templates
- Clear browser cache

### Issue: Face Detection Not Working
**Solution**:
- Verify Baidu API credentials (if using real credentials)
- Check browser console for API errors
- Use default credentials for testing

## Advanced Configuration

### Scaling
For higher load:
1. Go to Service Settings
2. Change Plan to Standard or Advanced
3. Enable auto-scaling if available

### Custom Domain
1. Go to Service Settings → Custom Domain
2. Add your domain and update DNS records
3. Render will provide SSL certificate

### Environment Management
To add or modify environment variables:
1. Service Settings → Environment
2. Update variables and redeploy

## Deployment Checklist

- [ ] Repository pushed to GitHub/GitLab
- [ ] render.yaml file present
- [ ] package.json updated with dependencies
- [ ] .env.example created
- [ ] .gitignore configured
- [ ] Baidu credentials added (optional)
- [ ] Service created on Render
- [ ] Build succeeded
- [ ] Homepage loads
- [ ] Static resources load
- [ ] Socket.io connects
- [ ] Image upload works (if needed)

## Documentation

See the following files for more information:
- `DEPLOYMENT.md` - Detailed deployment guide
- `.env.example` - Environment variable reference
- `render.yaml` - Render configuration
- `package.json` - Project dependencies

## Support

If you encounter issues:
1. Check Render logs in dashboard
2. Review browser console (F12)
3. Verify all files are committed and pushed
4. Check that render.yaml is in repository root

## Next Steps

After successful deployment:
1. Share the Render URL with others
2. Test all features thoroughly
3. Monitor logs for any issues
4. Consider setting up custom domain
5. Plan scaling if needed
