import pandas as pd
from typing import List, Dict, Tuple
import random
import string
import re

def generate_username(name: str, student_id: str) -> str:
    """Generate username from name and student ID"""
    # Clean name and take first name + last name initial
    name_parts = name.lower().split()
    if len(name_parts) >= 2:
        username = name_parts[0] + name_parts[-1][0] + student_id[-3:]
    else:
        username = name_parts[0] + student_id[-3:]
    
    # Remove special characters
    username = re.sub(r'[^a-z0-9]', '', username)
    return username

def generate_password(length: int = 8) -> str:
    """Generate a random password"""
    characters = string.ascii_letters + string.digits
    return ''.join(random.choice(characters) for _ in range(length))

def generate_email(name: str, student_id: str) -> str:
    """Generate email from name and student ID"""
    name_parts = name.lower().split()
    if len(name_parts) >= 2:
        email_prefix = name_parts[0] + "." + name_parts[-1] + student_id[-3:]
    else:
        email_prefix = name_parts[0] + student_id[-3:]
    
    # Remove special characters
    email_prefix = re.sub(r'[^a-z0-9.]', '', email_prefix)
    return f"{email_prefix}@student.edu"

def parse_csv(file_path: str) -> Tuple[List[Dict], List[Dict]]:
    """Parse CSV and return student data and generated credentials"""
    df = pd.read_csv(file_path)
    
    # Convert to records
    student_records = df.to_dict(orient='records')
    
    # Generate credentials for each student
    credentials = []
    for record in student_records:
        student_id = str(record.get('ID', ''))
        name = record.get('name', f'Student {student_id}')
        
        username = generate_username(name, student_id)
        password = generate_password()
        email = generate_email(name, student_id)
        
        credentials.append({
            'student_id': student_id,
            'name': name,
            'username': username,
            'password': password,
            'email': email
        })
    
    return student_records, credentials

def save_credentials_to_csv(credentials: List[Dict], file_path: str):
    """Save generated credentials to CSV file"""
    df = pd.DataFrame(credentials)
    df.to_csv(file_path, index=False)
    return file_path
