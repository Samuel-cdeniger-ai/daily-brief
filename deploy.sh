#!/bin/bash
# Build and deploy the Samuel Daily Brief frontend to Netlify
# Run from: workspace/projects/daily-brief/frontend/

set -euo pipefail

echo "==> Installing dependencies..."
npm install

echo "==> Building Next.js app..."
npm run build

echo "==> Deploying to Netlify..."
netlify deploy --prod --dir=.next --site=samuel-daily-brief

echo ""
echo "✓ Deployment complete."
