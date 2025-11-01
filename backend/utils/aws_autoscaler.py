"""
AWS Autoscaling Mock/Integration Module
Ready for real AWS credentials
"""

import boto3
import logging
from typing import Dict, Optional
from datetime import datetime
import os

logger = logging.getLogger(__name__)


class AWSAutoscaler:
    """
    AWS Autoscaling Manager
    Currently in MOCK mode - will use real AWS when credentials are provided
    """
    
    def __init__(self):
        self.aws_access_key = os.environ.get('AWS_ACCESS_KEY_ID')
        self.aws_secret_key = os.environ.get('AWS_SECRET_ACCESS_KEY')
        self.aws_region = os.environ.get('AWS_REGION', 'us-east-1')
        self.is_mock = not (self.aws_access_key and self.aws_secret_key)
        
        if self.is_mock:
            logger.info("🔶 AWS Autoscaler running in MOCK mode (no credentials)")
        else:
            try:
                self.ec2_client = boto3.client(
                    'ec2',
                    aws_access_key_id=self.aws_access_key,
                    aws_secret_access_key=self.aws_secret_key,
                    region_name=self.aws_region
                )
                self.asg_client = boto3.client(
                    'autoscaling',
                    aws_access_key_id=self.aws_access_key,
                    aws_secret_access_key=self.aws_secret_key,
                    region_name=self.aws_region
                )
                logger.info("✅ AWS Autoscaler connected with real credentials")
            except Exception as e:
                logger.error(f"❌ AWS connection failed: {e}")
                self.is_mock = True
    
    def scale_instances(self, desired_instances: int, instance_type: str = "t3.medium") -> Dict:
        """
        Scale EC2 instances (or mock the action)
        
        Args:
            desired_instances: Number of instances needed
            instance_type: EC2 instance type
        
        Returns:
            Dict with scaling status
        """
        timestamp = datetime.utcnow().isoformat()
        
        if self.is_mock:
            # MOCK MODE
            result = {
                'status': 'mock_success',
                'mode': 'MOCK',
                'message': f'Would scale to {desired_instances} instances of type {instance_type}',
                'current_instances': 2,  # Simulated
                'desired_instances': desired_instances,
                'instance_type': instance_type,
                'timestamp': timestamp,
                'note': '🔶 Running in mock mode. Add AWS credentials to enable real autoscaling.'
            }
            logger.info(f"🔶 MOCK: Would scale to {desired_instances} instances")
            return result
        
        else:
            # REAL AWS MODE
            try:
                asg_name = os.environ.get('AWS_ASG_NAME', 'my-autoscaling-group')
                
                response = self.asg_client.set_desired_capacity(
                    AutoScalingGroupName=asg_name,
                    DesiredCapacity=desired_instances,
                    HonorCooldown=True
                )
                
                result = {
                    'status': 'success',
                    'mode': 'REAL',
                    'message': f'Successfully scaled to {desired_instances} instances',
                    'desired_instances': desired_instances,
                    'instance_type': instance_type,
                    'asg_name': asg_name,
                    'timestamp': timestamp
                }
                logger.info(f"✅ Real AWS scaling: {desired_instances} instances")
                return result
            
            except Exception as e:
                logger.error(f"❌ AWS scaling failed: {e}")
                return {
                    'status': 'error',
                    'mode': 'REAL',
                    'message': f'Scaling failed: {str(e)}',
                    'timestamp': timestamp
                }
    
    def get_current_capacity(self) -> Dict:
        """Get current autoscaling group capacity"""
        if self.is_mock:
            return {
                'mode': 'MOCK',
                'current_instances': 2,
                'min_instances': 1,
                'max_instances': 20,
                'desired_instances': 2,
                'note': 'Mock data - add AWS credentials for real metrics'
            }
        else:
            try:
                asg_name = os.environ.get('AWS_ASG_NAME', 'my-autoscaling-group')
                response = self.asg_client.describe_auto_scaling_groups(
                    AutoScalingGroupNames=[asg_name]
                )
                
                if response['AutoScalingGroups']:
                    asg = response['AutoScalingGroups'][0]
                    return {
                        'mode': 'REAL',
                        'current_instances': len(asg['Instances']),
                        'min_instances': asg['MinSize'],
                        'max_instances': asg['MaxSize'],
                        'desired_instances': asg['DesiredCapacity'],
                        'asg_name': asg_name
                    }
                else:
                    return {'mode': 'REAL', 'error': 'ASG not found'}
            except Exception as e:
                logger.error(f"Error getting capacity: {e}")
                return {'mode': 'REAL', 'error': str(e)}
    
    def trigger_predictive_scaling(self, prediction_data: Dict) -> Dict:
        """
        Trigger autoscaling based on ML prediction
        
        Args:
            prediction_data: Dict containing predicted traffic and scaling recommendation
        
        Returns:
            Dict with scaling action result
        """
        recommended_instances = prediction_data.get('recommended_instances', 2)
        instance_type = prediction_data.get('instance_type', 't3.medium')
        
        # Execute scaling
        scaling_result = self.scale_instances(recommended_instances, instance_type)
        
        # Add prediction context
        scaling_result['prediction_data'] = prediction_data
        
        return scaling_result


# Global autoscaler instance
autoscaler = AWSAutoscaler()


def get_autoscaler() -> AWSAutoscaler:
    """Get the global autoscaler instance"""
    return autoscaler
