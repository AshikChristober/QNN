import pennylane as qml
import numpy as np
from typing import Dict, List

# Define the number of qubits (keep it small for speed)
NUM_QUBITS = 3

# Create a device (Simulator)
dev = qml.device("default.qubit", wires=NUM_QUBITS)

# Define the Quantum Circuit (Ansatz)
@qml.qnode(dev)
def quantum_circuit(inputs: List[float]):
    """
    Quantum circuit for feature extraction
    """
    # Encode classical data into quantum states
    qml.RX(inputs[0], wires=0)
    qml.RY(inputs[1], wires=1)
    qml.RZ(inputs[2], wires=2)
    
    # Add some entanglement
    qml.CNOT(wires=[0, 1])
    qml.CNOT(wires=[1, 2])
    
    # Measure
    return qml.expval(qml.PauliZ(0))

def extract_quantum_features(customer_data: List[float]) -> Dict:
    """
    Extract high-dimensional features using QNN
    """
    # Normalize data to 0-1 range (required for quantum gates)
    normalized = [x / 100.0 for x in customer_data]
    
    # Run the quantum circuit
    quantum_state = quantum_circuit(normalized)
    
    # Return features and classification
    return {
        "quantum_feature": float(quantum_state),
        "classification": "High Value" if quantum_state > 0 else "Standard"
    }

def batch_quantum_analysis(customer_list: List[Dict]) -> List[Dict]:
    """
    Process multiple customers through the QNN
    """
    results = []
    
    for customer in customer_list:
        # Extract features for QNN
        features = [
            customer['age'],
            customer['spending_score'],
            customer['frequency']
        ]
        
        # Run quantum analysis
        quantum_result = extract_quantum_features(features)
        
        # Combine results
        results.append({
            'customer_id': customer['customer_id'],
            'behavior_class': customer['behavior_class'],
            'quantum_feature': quantum_result['quantum_feature'],
            'qnn_classification': quantum_result['classification']
        })
    
    return results
