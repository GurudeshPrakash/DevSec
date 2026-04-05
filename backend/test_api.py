import http.client

try:
    conn = http.client.HTTPConnection("127.0.0.1", 5000)
    conn.request("POST", "/api/auth/login") # Check if auth routes exist
    res = conn.getresponse()
    print(f"Status: {res.status}")
    print(f"Reason: {res.reason}")
    print(f"Data: {res.read().decode()}")
except Exception as e:
    print(f"Error: {e}")
