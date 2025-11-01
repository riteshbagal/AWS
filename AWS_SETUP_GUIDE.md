# 🔧 AWS Integration Guide

This guide helps you connect the AI Predictive Autoscaling System to real AWS infrastructure.

## Current Status: MOCK MODE ✅
Your system is running in **Mock Mode** - perfect for testing without AWS credentials!

## Enable Real AWS Autoscaling

### Step 1: Setup AWS Auto Scaling Group

1. **Login to AWS Console** → Go to EC2 → Auto Scaling Groups

2. **Create Auto Scaling Group**:
   - Name: `my-app-autoscaling-group`
   - Launch Template: Select your EC2 launch template
   - VPC & Subnets: Choose appropriate network
   - **Min size**: 1
   - **Desired capacity**: 2
   - **Max size**: 20

3. **Add Target Tracking Policy** (optional):
   - Metric: Average CPU Utilization
   - Target value: 70%

4. **Note down the Auto Scaling Group name** - you'll need it!

### Step 2: Create IAM User with Autoscaling Permissions

1. **Go to IAM** → Users → Create User
   - Name: `autoscaling-api-user`

2. **Attach Policy** - Create inline policy:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "autoscaling:SetDesiredCapacity",
        "autoscaling:DescribeAutoScalingGroups",
        "autoscaling:UpdateAutoScalingGroup"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeInstances"
      ],
      "Resource": "*"
    }
  ]
}
```

3. **Create Access Keys**:
   - Security credentials → Create access key
   - Select "Application running outside AWS"
   - Download credentials (you won't see them again!)

### Step 3: Add Credentials to Backend

Edit `/app/backend/.env` file:

```bash
# Open the file
nano /app/backend/.env

# Add these lines (replace with your actual values)
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_REGION=us-east-1
AWS_ASG_NAME=my-app-autoscaling-group

# Save and exit (Ctrl+X, Y, Enter)
```

### Step 4: Restart Backend

```bash
sudo supervisorctl restart backend

# Check if it's running
sudo supervisorctl status backend

# Verify logs
tail -f /var/log/supervisor/backend.err.log
```

You should see:
```
✅ AWS Autoscaler connected with real credentials
```

### Step 5: Test Real Autoscaling

```bash
# Check status (should show REAL mode)
curl http://localhost:8001/api/autoscaling/status

# Generate a prediction
curl -X POST http://localhost:8001/api/predict \
  -H "Content-Type: application/json" \
  -d '{"date": "2025-10-20", "hour": 18, "model": "xgboost"}'

# Trigger autoscaling based on prediction
# (Use the scaling_recommendation from prediction result)
curl -X POST http://localhost:8001/api/autoscaling/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "prediction_data": {
      "recommended_instances": 8,
      "instance_type": "t3.xlarge",
      "predicted_traffic": 7500
    }
  }'
```

## How It Works in Real Mode

1. **Prediction Generation**:
   - ML models (XGBoost/LSTM) analyze date, time, festivals, campaigns
   - Predicts expected traffic

2. **Scaling Decision**:
   - System calculates required instances based on traffic
   - Recommends instance type (t3.small → t3.2xlarge)

3. **AWS Execution**:
   - `boto3` calls AWS Auto Scaling API
   - Updates desired capacity in your ASG
   - AWS automatically launches/terminates instances

## Scaling Thresholds

```
Traffic         → Instances → Type
< 1,500 req/h   → 2         → t3.small
< 3,000 req/h   → 3         → t3.medium
< 5,000 req/h   → 5         → t3.large
< 8,000 req/h   → 8         → t3.xlarge
> 8,000 req/h   → 12        → t3.2xlarge
```

## Cost Estimation

Example monthly costs (us-east-1):
- **Normal days** (2-3 instances): $50-75/month
- **Festival days** (8-12 instances): $200-300/month (temporary spike)
- **Average** with smart scaling: ~$100-150/month

💡 **Savings**: Compared to fixed 12 instances (for peak), save ~60% monthly!

## Dashboard Features in Real Mode

Once connected:
- ✅ Autoscaling Status shows "Live Mode"
- ✅ Current capacity from AWS (not mock)
- ✅ Real-time instance counts
- ✅ Actual scaling actions logged

## Troubleshooting

### "Access Denied" Error
- Check IAM permissions
- Verify Access Key ID and Secret Key
- Ensure ASG name is correct

### "ASG Not Found" Error
- Verify `AWS_ASG_NAME` matches exactly
- Check AWS region matches (`AWS_REGION`)
- Confirm ASG exists in correct region

### Still in Mock Mode
```bash
# Check if credentials are loaded
grep AWS /app/backend/.env

# Check backend logs
tail -f /var/log/supervisor/backend.err.log

# Restart backend
sudo supervisorctl restart backend
```

### Test Credentials Manually
```bash
# Install AWS CLI (if needed)
pip install awscli

# Test credentials
AWS_ACCESS_KEY_ID=your_key AWS_SECRET_ACCESS_KEY=your_secret \
  aws autoscaling describe-auto-scaling-groups \
  --region us-east-1 \
  --auto-scaling-group-names your-asg-name
```

## Security Best Practices

1. **Never commit credentials** to Git
2. **Use IAM roles** in production (for EC2-hosted apps)
3. **Rotate keys** regularly
4. **Minimum permissions** - only autoscaling actions
5. **Monitor CloudTrail** for autoscaling events

## Advanced: Automated Scaling Schedule

You can automate predictions and scaling:

```bash
# Create a cron job
crontab -e

# Add this line (runs every hour)
0 * * * * curl -X POST http://localhost:8001/api/predict -H "Content-Type: application/json" -d '{"date": "'$(date +\%Y-\%m-\%d)'", "hour": '$(date +\%-H)', "model": "xgboost"}' | jq -r '.scaling_recommendation' | curl -X POST http://localhost:8001/api/autoscaling/trigger -H "Content-Type: application/json" -d @-
```

This will:
- Predict traffic for current hour
- Automatically trigger autoscaling
- Run every hour

## Monitoring

### CloudWatch Metrics to Watch
- Auto Scaling Group: Desired/Current/In-Service instances
- EC2: CPU Utilization
- Application: Request count

### Set Alarms
1. High CPU (>80%) for 5 minutes
2. Low CPU (<20%) for 30 minutes
3. Instance launch failures

## Need Help?

1. Check backend logs: `tail -f /var/log/supervisor/backend.err.log`
2. Test API: `curl http://localhost:8001/api/autoscaling/status`
3. Verify AWS credentials: Check IAM permissions
4. Review ASG settings: AWS Console → EC2 → Auto Scaling Groups

---

## Quick Reference

**Enable Real Mode**:
```bash
# Edit .env
nano /app/backend/.env

# Add credentials
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
AWS_ASG_NAME=your-asg-name

# Restart
sudo supervisorctl restart backend
```

**Test**:
```bash
curl http://localhost:8001/api/autoscaling/status
```

Should show: `"mode": "REAL"` ✅

---

**🚀 That's it! Your AI Autoscaling System is now connected to AWS!**
