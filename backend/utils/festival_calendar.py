"""
Festival Calendar for India (2025-2026)
Hardcoded festival and campaign dates for predictive autoscaling
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional

# Indian Festivals and National Holidays (2025-2026)
INDIAN_FESTIVALS = {
    # 2025
    '2025-01-14': 'Makar Sankranti',
    '2025-01-26': 'Republic Day',
    '2025-03-14': 'Holi',
    '2025-03-30': 'Ramadan Start',
    '2025-03-31': 'Eid al-Fitr',
    '2025-04-10': 'Mahavir Jayanti',
    '2025-04-14': 'Baisakhi',
    '2025-08-15': 'Independence Day',
    '2025-08-27': 'Janmashtami',
    '2025-09-05': 'Ganesh Chaturthi',
    '2025-10-02': 'Gandhi Jayanti',
    '2025-10-12': 'Dussehra',
    '2025-10-20': 'Diwali',
    '2025-10-19': 'Diwali Week',
    '2025-10-21': 'Diwali Week',
    '2025-10-22': 'Diwali Week',
    '2025-11-05': 'Guru Nanak Jayanti',
    '2025-12-25': 'Christmas',
    
    # 2026
    '2026-01-14': 'Makar Sankranti',
    '2026-01-26': 'Republic Day',
    '2026-03-04': 'Holi',
    '2026-03-20': 'Ramadan Start',
    '2026-03-21': 'Eid al-Fitr',
    '2026-03-29': 'Mahavir Jayanti',
    '2026-04-14': 'Baisakhi',
    '2026-08-15': 'Independence Day',
    '2026-08-16': 'Janmashtami',
    '2026-09-25': 'Ganesh Chaturthi',
    '2026-10-02': 'Gandhi Jayanti',
    '2026-10-01': 'Dussehra',
    '2026-11-08': 'Diwali',
    '2026-11-07': 'Diwali Week',
    '2026-11-09': 'Diwali Week',
    '2026-11-10': 'Diwali Week',
    '2026-11-24': 'Guru Nanak Jayanti',
    '2026-12-25': 'Christmas',
}

# E-commerce Sales Campaigns
CAMPAIGNS = {
    # 2025
    '2025-01-15': 'Pongal Sale',
    '2025-01-20': 'Republic Day Sale',
    '2025-02-14': 'Valentine Day Sale',
    '2025-03-08': 'Women\'s Day Sale',
    '2025-03-10': 'Holi Sale',
    '2025-04-01': 'April Fool Sale',
    '2025-05-11': 'Mother\'s Day Sale',
    '2025-06-15': 'Mid Year Sale',
    '2025-06-21': 'Father\'s Day Sale',
    '2025-07-15': 'Prime Day Sale',
    '2025-08-10': 'Independence Day Sale',
    '2025-09-01': 'Ganesh Chaturthi Sale',
    '2025-10-10': 'Festive Season Sale',
    '2025-10-15': 'Diwali Mega Sale',
    '2025-11-28': 'Black Friday',
    '2025-12-01': 'Cyber Monday',
    '2025-12-20': 'Year End Sale',
    
    # 2026
    '2026-01-15': 'Pongal Sale',
    '2026-01-20': 'Republic Day Sale',
    '2026-02-14': 'Valentine Day Sale',
    '2026-03-08': 'Women\'s Day Sale',
    '2026-03-01': 'Holi Sale',
    '2026-04-01': 'April Fool Sale',
    '2026-05-10': 'Mother\'s Day Sale',
    '2026-06-15': 'Mid Year Sale',
    '2026-06-21': 'Father\'s Day Sale',
    '2026-07-15': 'Prime Day Sale',
    '2026-08-10': 'Independence Day Sale',
    '2026-09-20': 'Ganesh Chaturthi Sale',
    '2026-10-25': 'Festive Season Sale',
    '2026-11-05': 'Diwali Mega Sale',
    '2026-11-27': 'Black Friday',
    '2026-11-30': 'Cyber Monday',
    '2026-12-20': 'Year End Sale',
}


def is_festival(date_str: str) -> bool:
    """Check if a given date is a festival"""
    return date_str in INDIAN_FESTIVALS


def is_campaign(date_str: str) -> bool:
    """Check if a given date is a campaign day"""
    return date_str in CAMPAIGNS


def get_festival_name(date_str: str) -> Optional[str]:
    """Get festival name for a given date"""
    return INDIAN_FESTIVALS.get(date_str)


def get_campaign_name(date_str: str) -> Optional[str]:
    """Get campaign name for a given date"""
    return CAMPAIGNS.get(date_str)


def get_event_info(date_str: str) -> Dict:
    """Get complete event information for a date"""
    return {
        'date': date_str,
        'is_festival': is_festival(date_str),
        'festival_name': get_festival_name(date_str) or 'None',
        'is_campaign': is_campaign(date_str),
        'campaign_name': get_campaign_name(date_str) or 'None',
        'is_special_day': is_festival(date_str) or is_campaign(date_str)
    }


def days_to_next_festival(target_date: datetime) -> int:
    """Calculate days until the next festival from target date"""
    date_str = target_date.strftime('%Y-%m-%d')
    
    # Get all future festival dates
    future_festivals = [
        datetime.strptime(d, '%Y-%m-%d') 
        for d in INDIAN_FESTIVALS.keys() 
        if d > date_str
    ]
    
    if not future_festivals:
        return 365  # No upcoming festivals
    
    next_festival = min(future_festivals)
    return (next_festival - target_date).days


def get_festival_proximity(target_date: datetime) -> float:
    """
    Calculate festival proximity score (0 to 1)
    Higher score means closer to a festival
    """
    days = days_to_next_festival(target_date)
    import numpy as np
    return float(np.exp(-days / 7))


def get_all_festivals_in_range(start_date: str, end_date: str) -> List[Dict]:
    """Get all festivals and campaigns in a date range"""
    events = []
    
    for date_str, name in INDIAN_FESTIVALS.items():
        if start_date <= date_str <= end_date:
            events.append({
                'date': date_str,
                'name': name,
                'type': 'festival'
            })
    
    for date_str, name in CAMPAIGNS.items():
        if start_date <= date_str <= end_date:
            events.append({
                'date': date_str,
                'name': name,
                'type': 'campaign'
            })
    
    return sorted(events, key=lambda x: x['date'])


def get_festival_intensity(date_str: str) -> float:
    """
    Get festival intensity multiplier
    Major festivals: 5-8x
    Regular festivals: 3-5x
    Campaigns: 2-4x
    """
    if is_festival(date_str):
        festival_name = get_festival_name(date_str)
        # Major festivals
        if festival_name in ['Diwali', 'Holi', 'Eid al-Fitr', 'Christmas', 'Diwali Week']:
            return 7.0
        # Regular festivals
        return 4.0
    
    elif is_campaign(date_str):
        campaign_name = get_campaign_name(date_str)
        # Mega sales
        if 'Mega' in campaign_name or 'Black Friday' in campaign_name or 'Diwali' in campaign_name:
            return 5.0
        # Regular sales
        return 3.0
    
    return 1.0  # Normal day
