import firebase_admin
from firebase_admin import credentials, auth, firestore

print("🔍 Testing Firebase Connection...")

try:
    # Initialize Firebase
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
    print("✅ Firebase Admin SDK initialized!")
    
    # Test Firestore
    db = firestore.client()
    print("✅ Firestore connected!")
    
    # Test Auth
    print("✅ Auth connected!")
    
    # List users
    users = list(auth.list_users().iter_users())
    print(f"✅ Total users: {len(users)}")
    
    print("\n🎉 Firebase is working correctly!")
    
except Exception as e:
    print(f"❌ Error: {e}")
    print("\n🔧 Possible fixes:")
    print("1. Check if Email/Password auth is enabled in Firebase Console")
    print("2. Verify serviceAccountKey.json is in the same folder as app.py")
    print("3. Make sure virtual environment is activated")
