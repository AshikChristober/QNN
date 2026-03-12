import asyncio
import random
import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import firebase_admin
from firebase_admin import credentials, firestore
import pennylane as qml
import numpy as np
from typing import List, Dict
import uvicorn

# Initialize Firebase
cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

# Initialize Quantum Device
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

def generate_live_customer_data(count: int = 15) -> List[Dict]:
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

# Global flag to control the data generator
data_generator_running = False

async def live_data_generator():
    """Generate data every 3 seconds"""
    global data_generator_running
    data_generator_running = True
    print("🚀 Live Data Generator Started!")
    
    while data_generator_running:
        try:
            # Generate new data
            data = generate_live_customer_data(15)
            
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

# Create FastAPI app
app = FastAPI(title="Live Quantum Data Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "healthy", "message": "Live Data Generator Running"}

@app.get("/api/live-data")
def get_live_data():
    try:
        docs = db.collection('live_customer_data').limit(50).order_by("timestamp", direction=firestore.Query.DESCENDING).stream()
        data = [doc.to_dict() for doc in docs]
        return {"data": data, "count": len(data)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.on_event("startup")
async def startup_event():
    """Start the data generator when server starts"""
    global data_generator_running
    data_generator_running = True
    asyncio.create_task(live_data_generator())
    print("🚀 Live Data Generator Started on Server Startup!")

@app.on_event("shutdown")
async def shutdown_event():
    """Stop the data generator when server stops"""
    global data_generator_running
    data_generator_running = False
    print("🛑 Live Data Generator Stopped!")

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=5000)