#!/usr/bin/env bash
# Creates the daily reminder job next to an Amplify Gen 3 app:
#   IAM role for the Lambda (logs + amplifygen3:Connect on this app's backend branches + ses:SendEmail from one address)
#   the Lambda itself (reminders/function.zip, built with `npm run build` in reminders/)
#   an IAM role for EventBridge Scheduler and one daily schedule per environment.
# Usage: FROM_EMAIL=you@example.org ENV=preview BACKEND_URL=https://... APP_URL=https://... ./infra/setup-reminders.sh
# FROM_EMAIL must be a verified Amazon SES identity (aws sesv2 create-email-identity --email-identity ...).
set -euo pipefail
: "${FROM_EMAIL:?}" "${ENV:?}" "${BACKEND_URL:?}" "${APP_URL:?}"
REGION="${AWS_REGION:-eu-north-1}"
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
HERE="$(cd "$(dirname "$0")" && pwd)"
TMP="$(mktemp -d)"
for f in lambda-trust lambda-policy sched-trust sched-policy; do
  sed -e "s/__ACCOUNT_ID__/${ACCOUNT_ID}/g" -e "s/__FROM_EMAIL__/${FROM_EMAIL}/g" -e "s/eu-north-1/${REGION}/g" "$HERE/$f.json" > "$TMP/$f.json"
done

if ! aws iam get-role --role-name quakeready-reminders-lambda >/dev/null 2>&1; then
  aws iam create-role --role-name quakeready-reminders-lambda --assume-role-policy-document "file://$TMP/lambda-trust.json" >/dev/null
fi
aws iam put-role-policy --role-name quakeready-reminders-lambda --policy-name quakeready-reminders --policy-document "file://$TMP/lambda-policy.json"

if ! aws lambda get-function --function-name quakeready-reminders >/dev/null 2>&1; then
  sleep 10 # new role propagation
  aws lambda create-function --function-name quakeready-reminders --runtime nodejs22.x --architectures arm64 \
    --handler index.handler --role "arn:aws:iam::${ACCOUNT_ID}:role/quakeready-reminders-lambda" \
    --zip-file "fileb://$HERE/../reminders/function.zip" --timeout 120 --memory-size 256 \
    --environment "Variables={FROM_EMAIL=QuakeReady <${FROM_EMAIL}>}" >/dev/null
else
  aws lambda update-function-code --function-name quakeready-reminders --zip-file "fileb://$HERE/../reminders/function.zip" >/dev/null
fi

if ! aws iam get-role --role-name quakeready-reminders-scheduler >/dev/null 2>&1; then
  aws iam create-role --role-name quakeready-reminders-scheduler --assume-role-policy-document "file://$TMP/sched-trust.json" >/dev/null
fi
aws iam put-role-policy --role-name quakeready-reminders-scheduler --policy-name invoke-reminders --policy-document "file://$TMP/sched-policy.json"

INPUT=$(printf '{"backendUrl":"%s","appUrl":"%s"}' "$BACKEND_URL" "$APP_URL")
TARGET=$(python3 -c 'import json,sys; print(json.dumps({"Arn":sys.argv[1],"RoleArn":sys.argv[2],"Input":sys.argv[3],"RetryPolicy":{"MaximumRetryAttempts":2}}))' \
  "arn:aws:lambda:${REGION}:${ACCOUNT_ID}:function:quakeready-reminders" "arn:aws:iam::${ACCOUNT_ID}:role/quakeready-reminders-scheduler" "$INPUT")
NAME="quakeready-reminders-${ENV}"
if aws scheduler get-schedule --name "$NAME" >/dev/null 2>&1; then CMD=update-schedule; else CMD=create-schedule; fi
aws scheduler "$CMD" --name "$NAME" --schedule-expression "cron(0 9 * * ? *)" --schedule-expression-timezone Europe/Istanbul \
  --flexible-time-window Mode=OFF --target "$TARGET" >/dev/null
echo "Daily reminders for ${ENV} scheduled at 09:00 Europe/Istanbul."
