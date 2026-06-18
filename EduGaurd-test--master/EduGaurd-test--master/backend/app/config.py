import os

MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/eduguard')
SECRET_KEY = os.getenv('SECRET_KEY', 'supersecretkey')
ALGORITHM = 'HS256'
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24
