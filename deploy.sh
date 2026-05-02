#!/bin/bash

# TeamSync - Automated GCP Deployment Script
# Usage: ./deploy.sh <PROJECT_ID> <REGION>
# Example: ./deploy.sh teamsync-prod-2024 us-central1

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID=${1:-}
REGION=${2:-us-central1}
DB_INSTANCE="teamsync-db"
STORAGE_BUCKET="teamsync-files-prod"
SERVICE_ACCOUNT="teamsync-runner"

# Credentials (Update these!)
DB_PASSWORD="vyy80FeOj3uvxCHy9oMhRg=="
JWT_SECRET="kz1kbwAAxVbpUhRV9FwiF9GOJn1/qL2j4nuKxvjpLLA="
JWT_REFRESH_SECRET="WhiACBODuJvEg/eo3HmcYf4IUOIUD7HQqydZ/dxZp9Q="

# Function to print colored output
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_header() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}$1${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
}

# Validate inputs
if [ -z "$PROJECT_ID" ]; then
    print_error "Project ID is required!"
    echo "Usage: ./deploy.sh <PROJECT_ID> <REGION>"
    echo "Example: ./deploy.sh teamsync-prod-2024 us-central1"
    exit 1
fi

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    print_error "gcloud CLI is not installed!"
    exit 1
fi

print_header "TeamSync - GCP Deployment Script"
echo "Project ID: $PROJECT_ID"
echo "Region: $REGION"
echo ""

# Step 1: Authenticate
print_header "Step 1: Authenticate with GCP"
gcloud auth login
gcloud config set project $PROJECT_ID
print_status "Authenticated and project set"

# Step 2: Enable APIs
print_header "Step 2: Enable Required APIs"
apis=(
    "run.googleapis.com"
    "sqladmin.googleapis.com"
    "storage-api.googleapis.com"
    "cloudbuild.googleapis.com"
    "artifactregistry.googleapis.com"
    "compute.googleapis.com"
)

for api in "${apis[@]}"; do
    print_status "Enabling $api..."
    gcloud services enable $api --quiet
done

# Step 3: Create Cloud SQL
print_header "Step 3: Set Up Cloud SQL Database"

print_status "Creating Cloud SQL instance..."
gcloud sql instances create $DB_INSTANCE \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=$REGION \
    --availability-type=ZONAL \
    --quiet 2>/dev/null || print_warning "Cloud SQL instance may already exist"

print_status "Creating database..."
gcloud sql databases create teamsync \
    --instance=$DB_INSTANCE \
    --quiet 2>/dev/null || print_warning "Database may already exist"

print_status "Setting database password..."
gcloud sql users set-password postgres \
    --instance=$DB_INSTANCE \
    --password=$DB_PASSWORD

# Get connection name
DB_CONN=$(gcloud sql instances describe $DB_INSTANCE --format='value(connectionName)')
print_status "Cloud SQL connection: $DB_CONN"

# Step 4: Create Storage Bucket
print_header "Step 4: Set Up Cloud Storage"

print_status "Creating storage bucket..."
gsutil mb -l $REGION gs://$STORAGE_BUCKET 2>/dev/null || print_warning "Storage bucket may already exist"

print_status "Setting bucket permissions..."
gsutil uniformbucketlevelaccess set on gs://$STORAGE_BUCKET 2>/dev/null || true

# Step 5: Create Service Account
print_header "Step 5: Set Up Service Account"

print_status "Creating service account..."
gcloud iam service-accounts create $SERVICE_ACCOUNT \
    --display-name="TeamSync Cloud Run" \
    --quiet 2>/dev/null || print_warning "Service account may already exist"

SERVICE_ACCOUNT_EMAIL="$SERVICE_ACCOUNT@$PROJECT_ID.iam.gserviceaccount.com"

print_status "Granting Cloud SQL Client role..."
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/cloudsql.client" \
    --quiet 2>/dev/null || true

print_status "Granting Cloud Storage Admin role..."
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
    --role="roles/storage.objectAdmin" \
    --quiet 2>/dev/null || true

# Step 6: Build and Deploy Backend
print_header "Step 6: Build and Deploy Backend"

print_status "Building backend Docker image..."
gcloud builds submit server \
    --tag gcr.io/$PROJECT_ID/teamsync-server \
    --quiet

print_status "Deploying backend to Cloud Run..."
gcloud run deploy teamsync-server \
    --image gcr.io/$PROJECT_ID/teamsync-server \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --memory 512Mi \
    --timeout 3600 \
    --service-account=$SERVICE_ACCOUNT_EMAIL \
    --add-cloudsql-instances $DB_CONN \
    --set-env-vars "NODE_ENV=production" \
    --set-env-vars "DB_USER=postgres" \
    --set-env-vars "DB_PASSWORD=$DB_PASSWORD" \
    --set-env-vars "DB_HOST=/cloudsql/$DB_CONN" \
    --set-env-vars "DB_PORT=5432" \
    --set-env-vars "DB_NAME=teamsync" \
    --set-env-vars "JWT_SECRET=$JWT_SECRET" \
    --set-env-vars "JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET" \
    --set-env-vars "GCP_PROJECT_ID=$PROJECT_ID" \
    --set-env-vars "GCP_BUCKET_NAME=$STORAGE_BUCKET" \
    --quiet

BACKEND_URL=$(gcloud run services describe teamsync-server --region $REGION --format='value(status.url)')
print_status "Backend deployed: $BACKEND_URL"

# Step 7: Build and Deploy Frontend
print_header "Step 7: Build and Deploy Frontend"

# Create .env for frontend
print_status "Creating frontend .env..."
cat > client/.env.production << EOF
VITE_API_URL=$BACKEND_URL
EOF

print_status "Building frontend Docker image..."
gcloud builds submit client \
    --tag gcr.io/$PROJECT_ID/teamsync-client \
    --quiet

print_status "Deploying frontend to Cloud Run..."
gcloud run deploy teamsync-client \
    --image gcr.io/$PROJECT_ID/teamsync-client \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --memory 256Mi \
    --quiet

FRONTEND_URL=$(gcloud run services describe teamsync-client --region $REGION --format='value(status.url)')
print_status "Frontend deployed: $FRONTEND_URL"

# Step 8: Update Backend with Frontend URL
print_header "Step 8: Update Configuration"

print_status "Updating backend with frontend URL..."
gcloud run services update teamsync-server \
    --region $REGION \
    --set-env-vars "CLIENT_URL=$FRONTEND_URL" \
    --quiet

# Step 9: Initialize Database
print_header "Step 9: Initialize Database"

print_status "Connecting to Cloud SQL and running migrations..."
print_warning "Note: You may need to manually connect and run migrations"
echo "Run this command after Cloud Proxy is set up:"
echo "psql -h /cloudsql/$DB_CONN -U postgres -d teamsync -f server/migrations/001_init.sql"

# Summary
print_header "Deployment Complete! 🎉"

echo "Backend URL: $BACKEND_URL"
echo "Frontend URL: $FRONTEND_URL"
echo "Database Connection: $DB_CONN"
echo ""
echo "Next steps:"
echo "1. Run database migrations (see instructions above)"
echo "2. Test login at: $FRONTEND_URL"
echo "3. Monitor logs: gcloud run logs read teamsync-server --region $REGION"
echo ""
echo "To view your services:"
echo "gcloud run services list --region $REGION"

print_status "Deployment script completed!"
