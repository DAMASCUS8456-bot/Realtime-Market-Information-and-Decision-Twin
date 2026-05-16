"""
IPFS Module for managing distributed ledger and data storage
Provides core IPFS functionality for the Economy Dashboard
"""

import json
import hashlib
from datetime import datetime
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
import uuid


@dataclass
class IPFSEntry:
    """Represents a single IPFS ledger entry"""
    timestamp: str
    type: str
    preview: str
    cid: str
    verified: bool
    data: Dict = None
    id: Optional[str] = None
    
    def __post_init__(self):
        if not self.id:
            self.id = str(uuid.uuid4())
    
    def to_dict(self) -> Dict:
        return asdict(self)


class IPFSManager:
    """
    Manages IPFS entries and distributed ledger operations
    Core functionality for storing, retrieving, and verifying entries
    """
    
    def __init__(self):
        self.entries: List[IPFSEntry] = []
        self.index: Dict[str, IPFSEntry] = {}
        self.verified_entries: List[str] = []
        self._initialize_entries()
    
    def _initialize_entries(self):
        """Initialize with default IPFS entries"""
        initial_entries = [
            {
                "timestamp": "2024-01-15T09:00:00Z",
                "type": "shock_event",
                "preview": "Fed rate hike announcement",
                "cid": "QmTIFS3ShhakX7Zk8kkX1T",
                "verified": True
            },
            {
                "timestamp": "2024-01-15T10:30:00Z",
                "type": "market_data",
                "preview": "Global equity index snapshot",
                "cid": "QmMarketData87291k3j",
                "verified": True
            },
            {
                "timestamp": "2024-01-15T11:45:00Z",
                "type": "contagion_trace",
                "preview": "Emerging market spillover effect",
                "cid": "QmContagion92847k2L",
                "verified": False
            },
            {
                "timestamp": "2024-01-15T13:20:00Z",
                "type": "prediction_model",
                "preview": "Economic stress scenario output",
                "cid": "QmPrediction73019mK",
                "verified": True
            }
        ]
        
        for entry_data in initial_entries:
            entry = IPFSEntry(**entry_data)
            self.add_entry(entry)
            if entry.verified:
                self.verified_entries.append(entry.id)
    
    def add_entry(self, entry: IPFSEntry) -> IPFSEntry:
        """Add a new entry to the ledger"""
        self.entries.append(entry)
        self.index[entry.id] = entry
        return entry
    
    def get_entry(self, entry_id: str) -> Optional[IPFSEntry]:
        """Retrieve an entry by ID"""
        return self.index.get(entry_id)
    
    def get_all_entries(self) -> List[Dict]:
        """Get all entries as list of dictionaries"""
        return [entry.to_dict() for entry in self.entries]
    
    def get_verified_entries(self) -> List[Dict]:
        """Get only verified entries"""
        verified = [entry.to_dict() for entry in self.entries if entry.verified]
        return verified
    
    def verify_entry(self, entry_id: str) -> bool:
        """Mark an entry as verified"""
        if entry_id in self.index and entry_id not in self.verified_entries:
            self.verified_entries.append(entry_id)
            self.index[entry_id].verified = True
            return True
        return False
    
    def create_entry(self, entry_type: str, preview: str, data: Dict) -> IPFSEntry:
        """Create a new IPFS entry with hash"""
        cid = self._generate_cid(data)
        timestamp = datetime.utcnow().isoformat() + "Z"
        
        entry = IPFSEntry(
            timestamp=timestamp,
            type=entry_type,
            preview=preview,
            cid=cid,
            verified=False,
            data=data
        )
        
        return self.add_entry(entry)
    
    def _generate_cid(self, data: Dict) -> str:
        """Generate a content identifier hash"""
        data_str = json.dumps(data, sort_keys=True)
        hash_obj = hashlib.sha256(data_str.encode())
        return f"Qm{hash_obj.hexdigest()[:18].upper()}"
    
    def get_entry_count(self) -> int:
        """Get total number of entries"""
        return len(self.entries)
    
    def get_verification_rate(self) -> float:
        """Get percentage of verified entries"""
        if not self.entries:
            return 0.0
        return (len(self.verified_entries) / len(self.entries)) * 100
    
    def export_ledger(self) -> Dict:
        """Export complete ledger state"""
        return {
            "entries": self.get_all_entries(),
            "verified_count": len(self.verified_entries),
            "total_count": len(self.entries),
            "verification_rate": self.get_verification_rate(),
            "exported_at": datetime.utcnow().isoformat() + "Z"
        }


# Initialize global IPFS manager
ipfs_manager = IPFSManager()


def get_ipfs_entries() -> List[Dict]:
    """Retrieve all IPFS entries"""
    return ipfs_manager.get_all_entries()


def add_ipfs_entry(entry_type: str, preview: str, data: Dict) -> Dict:
    """Create and add a new IPFS entry"""
    entry = ipfs_manager.create_entry(entry_type, preview, data)
    return entry.to_dict()


def verify_entry(entry_id: str) -> bool:
    """Verify an IPFS entry"""
    return ipfs_manager.verify_entry(entry_id)


def get_ledger_stats() -> Dict:
    """Get IPFS ledger statistics"""
    return {
        "total_entries": ipfs_manager.get_entry_count(),
        "verified_entries": len(ipfs_manager.verified_entries),
        "verification_rate": ipfs_manager.get_verification_rate()
    }
