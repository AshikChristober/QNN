from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import firebase_admin
from firebase_admin import credentials, auth, firestore
import pennylane as qml
import numpy as np
import random
import datetime
from typing import List, Dict
from dotenv import load_dotenv
import asyncio
import uvicorn

# Load environment variables
load_dotenv()

# Initialize FastAPI App
app = FastAPI(
    title="Quantum Customer Analysis API",
    description="API for customer behavior analysis using Quantum Neural Networks",
    version="1.0.0"
)

# ✅ FIXED: CORS Configuration (Must be added BEFORE any routes)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "*",  # Allow all origins (for testing only)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Firebase
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("✅ Firebase initialized successfully!")
except Exception as e:
    print(f"❌ Firebase initialization failed: {e}")
    raise

# ==================== QUANTUM MODEL (PennyLane) ====================
NUM_QUBITS = 3
dev = qml.device("default.qubit", wires=NUM_QUBITS)

@qml.qnode(dev)
def quantum_circuit(inputs):
    qml.RX(inputs[0], wires=0)
    qml.RY(inputs[1], wires=1)
    qml.RZ(inputs[2], wires=2)
    qml.CNOT(wires=[0, 1])
    qml.CNOT(wires=[1, 2])
    return qml.expval(qml.PauliZ(0))

def extract_quantum_features(customer_data: List[float]) -> Dict:
    normalized = [x / 100.0 for x in customer_data]
    quantum_state = quantum_circuit(normalized)
    return {
        "quantum_feature": float(quantum_state),
        "classification": "High Value" if quantum_state > 0 else "Standard"
    }

# ==================== DATA GENERATOR ====================
def generate_live_customer_data(count: int = 3) -> List[Dict]:
    behaviors = ["High Value", "Regular", "Churn Risk", "New Customer"]
    products = ["Electronics", "Clothing", "Home Goods", "Books", "Toys"]
    
    customers = []
    for i in range(count):
        customer = {
            "customer_id": f"CUST_{random.randint(1000, 9999)}",
            "timestamp": datetime.datetime.now().isoformat(),
            "age": random.randint(18, 70),
            "spending_score": random.randint(1, 100),
            "frequency": random.randint(1, 50),
            "product_category": random.choice(products),
            "behavior_class": random.choice(behaviors),
            "session_duration": random.randint(1, 120)
        }
        customers.append(customer)
    return customers

# Global flag for data generator
data_generator_running = False

async def live_data_generator():
    global data_generator_running
    data_generator_running = True
    print("🚀 Live Data Generator Started!")
    
    while data_generator_running:
        try:
            # Generate new data
            data = generate_live_customer_data(3)
            
            # Process through QNN
            for customer in data:
                features = [customer['age'], customer['spending_score'], customer['frequency']]
                quantum_result = extract_quantum_features(features)
                customer['quantum_feature'] = quantum_result['quantum_feature']
                customer['qnn_classification'] = quantum_result['classification']
            
            # Save to Firestore
            for customer in data:
                db.collection('live_customer_data').add(customer)
            
            print(f"✅ Generated {len(data)} customer records at {datetime.datetime.now()}")
            
            # Wait 3 seconds
            await asyncio.sleep(3)
            
        except Exception as e:
            print(f"❌ Error in data generation: {e}")
            await asyncio.sleep(3)

# ==================== API ENDPOINTS ====================

@app.post("/api/register")
def register(data: dict):
    try:
        user = auth.create_user(email=data['email'], password=data['password'])
        db.collection('users').document(user.uid).set({
            'email': data['email'],
            'created_at': datetime.datetime.now().isoformat()
        })
        return {"message": "User registered successfully", "uid": user.uid}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/login")
def login(data: dict):
    try:
        user = auth.get_user_by_email(data['email'])
        return {"message": "Login successful", "uid": user.uid}
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

@app.post("/api/generate-data")
def generate_data():
    data = generate_live_customer_data(10)
    for customer in data:
        db.collection('customer_data').add(customer)
    return {"message": "Live data generated and saved", "count": len(data)}

@app.post("/api/analyze")
def analyze_data():
    docs = db.collection('customer_data').limit(10).stream()
    results = []
    
    for doc in docs:
        customer = doc.to_dict()
        features = [customer['age'], customer['spending_score'], customer['frequency']]
        quantum_result = extract_quantum_features(features)
        
        results.append({
            'customer_id': customer['customer_id'],
            'behavior_class': customer['behavior_class'],
            'quantum_feature': quantum_result['quantum_feature'],
            'qnn_classification': quantum_result['classification']
        })
    
    return {"analysis": results}

@app.get("/api/user-data")
def get_user_data(authorization: str = Header(None)):
    token = authorization
    if not token:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        user = auth.verify_id_token(token)
        return {"uid": user['uid']}
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

# ✅ FIXED: Robust query with error handling
@app.get("/api/live-data")
def get_live_data():
    try:
        # Try to query with timestamp ordering
        try:
            docs = db.collection('live_customer_data').order_by("timestamp", direction=firestore.Query.DESCENDING).limit(15).stream()
            data = []
            
            for doc in docs:
                try:
                    doc_dict = doc.to_dict()
                    data.append(doc_dict)
                except Exception as e:
                    print(f"Error converting document: {e}")
                    continue
            
            if len(data) > 0:
                print(f"✅ Retrieved {len(data)} records from Firestore (with timestamp)")
                return {"data": data, "count": len(data)}
        except Exception as e:
            print(f"⚠️ Timestamp query failed: {e}")
            print("Trying fallback query...")
        
        # Fallback: Query without timestamp ordering
        docs = db.collection('live_customer_data').limit(15).stream()
        data = []
        
        for doc in docs:
            try:
                doc_dict = doc.to_dict()
                data.append(doc_dict)
            except Exception as e:
                print(f"Error converting document: {e}")
                continue
        
        print(f"✅ Retrieved {len(data)} records from Firestore (fallback)")
        return {"data": data, "count": len(data)}
        
    except Exception as e:
        print(f"❌ Error in get_live_data: {e}")
        # Return empty data instead of 500 error
        return {"data": [], "count": 0}

@app.get("/health")
def health_check():
    return {"status": "healthy", "message": "Live Data Generator Running"}

@app.on_event("startup")
async def startup_event():
    global data_generator_running
    data_generator_running = True
    asyncio.create_task(live_data_generator())
    print("🚀 Live Data Generator Started on Server Startup!")

@app.on_event("shutdown")
async def shutdown_event():
    global data_generator_running
    data_generator_running = False
    print("🛑 Live Data Generator Stopped!")

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=5000)