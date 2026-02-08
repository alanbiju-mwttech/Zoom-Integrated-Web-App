import requests, base64, json
from .config import settings

# https://zoom.us/oauth/token

async def generate_access_token():
    
    credentials = f"{settings.client_id}:{settings.client_secret}"
    encoded_credentials = base64.b64encode(credentials.encode()).decode()

    token_url = "https://zoom.us/oauth/token"
    headers = {
        "Authorization": f"Basic {encoded_credentials}",
        "Content-Type": "application/x-www-form-urlencoded"
    }
    data = {
        "grant_type": "account_credentials",
        "account_id": settings.account_id
    }

    try:
        response = requests.post(token_url, headers=headers, data=data)
        response.raise_for_status()
        
        token_info = response.json()
        access_token = token_info.get("access_token")

        return access_token

    except requests.exceptions.RequestException as e:
        print(f"An error occurred: {e}")
        if response is not None:
            print(f"Response details: {response.text}")
        return None