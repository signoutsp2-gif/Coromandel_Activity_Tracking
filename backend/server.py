from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from bson import ObjectId
import jwt
import bcrypt
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

app = FastAPI(title="Industrial Logistics API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ==================== ENUMS ====================

class UserRole(str, Enum):
    OPERATOR = "OPERATOR"
    SUPERVISOR = "SUPERVISOR"
    MANAGER = "MANAGER"
    ADMIN = "ADMIN"

class ActivityType(str, Enum):
    UNLOAD_LOAD_EMPTY_HDPE = "1_UNLOAD_LOAD_EMPTY_HDPE"
    LIFT_EMPTY_BALES_EOT = "2_LIFT_EMPTY_BALES_EOT"
    BAGGING_STACKING_PLATFORM = "3_BAGGING_STACKING_PLATFORM"
    BAGGING_DIRECT_TRUCK = "4_BAGGING_DIRECT_TRUCK"
    BAGGING_DIRECT_WAGON = "5_BAGGING_DIRECT_WAGON"
    DESTACKING_TRUCK_LOADING = "6_DESTACKING_TRUCK_LOADING"
    DESTACKING_WAGON_LOADING = "7_DESTACKING_WAGON_LOADING"
    UNLOAD_LOAD_RETURNS = "8_UNLOAD_LOAD_RETURNS"
    OFF_SPEC_SHIFTING = "9_OFF_SPEC_SHIFTING"
    SHIFT_BAGGING_TO_GODOWN = "10_SHIFT_BAGGING_TO_GODOWN"
    GODOWN_TO_BP_REPLENISHMENT = "11_GODOWN_TO_BP_REPLENISHMENT"
    TRUCK_LOADING_FROM_GODOWN = "12_TRUCK_LOADING_FROM_GODOWN"
    WAGON_LOADING_FROM_GODOWN = "13_WAGON_LOADING_FROM_GODOWN"
    STOCK_TRANSFER_PLATFORMS = "14_STOCK_TRANSFER_PLATFORMS"
    MISCELLANEOUS_HANDLING = "15_MISCELLANEOUS_HANDLING"
    LOADING_CONVEYOR_BELT = "16_LOADING_CONVEYOR_BELT"
    RESTACKING = "17_RESTACKING"

class Platform(str, Enum):
    BP1 = "BP1"
    BP2 = "BP2"

class Shift(str, Enum):
    A = "A"
    B = "B"
    C = "C"

class ActivityStatus(str, Enum):
    DRAFT = "DRAFT"
    SUBMITTED = "SUBMITTED"
    SYNCED = "SYNCED"
    APPROVED = "APPROVED"
    CORRECTED = "CORRECTED"

class VehicleType(str, Enum):
    TRUCK = "TRUCK"
    WAGON = "WAGON"

# ==================== MODELS ====================

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class UserCreate(BaseModel):
    username: str
    password: str
    display_name: str
    role: UserRole = UserRole.OPERATOR

class UserLogin(BaseModel):
    username: str
    password: str

class User(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    username: str
    display_name: str
    role: UserRole
    status: str = "active"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class ProductCreate(BaseModel):
    code: str
    name: str
    is_active: bool = True

class Product(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    code: str
    name: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class VehicleCreate(BaseModel):
    type: VehicleType
    identifier: str
    metadata: Optional[Dict[str, Any]] = {}

class Vehicle(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    type: VehicleType
    identifier: str
    metadata: Optional[Dict[str, Any]] = {}
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class ActivityCreate(BaseModel):
    activity_type: ActivityType
    product_code: str
    product_name: str
    bags: int
    mt: float
    platform: Platform
    bay_no: str
    vehicle_identifier: Optional[str] = None
    shift: Shift
    start_ts: datetime
    end_ts: Optional[datetime] = None
    off_spec_qty: Optional[float] = None
    return_reason: Optional[str] = None
    dispatch_plan_ref_id: Optional[str] = None
    status: ActivityStatus = ActivityStatus.DRAFT
    local_id: Optional[str] = None  # For offline sync

class Activity(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    activity_type: ActivityType
    product_code: str
    product_name: str
    bags: int
    mt: float
    platform: Platform
    bay_no: str
    vehicle_identifier: Optional[str] = None
    operator_user_id: str
    operator_username: str
    shift: Shift
    start_ts: datetime
    end_ts: Optional[datetime] = None
    off_spec_qty: Optional[float] = None
    return_reason: Optional[str] = None
    dispatch_plan_ref_id: Optional[str] = None
    status: ActivityStatus
    local_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    correction_reason: Optional[str] = None

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class ActivityUpdate(BaseModel):
    end_ts: Optional[datetime] = None
    status: Optional[ActivityStatus] = None
    correction_reason: Optional[str] = None

class DashboardStats(BaseModel):
    live_bagging_mt_bp1: float
    live_bagging_mt_bp2: float
    stock_bags_bp1: int
    stock_bags_bp2: int
    stock_mt_bp1: float
    stock_mt_bp2: float
    exceptions_count: int
    pending_approvals: int

# ==================== AUTH HELPERS ====================

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        user["_id"] = str(user["_id"])
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    # Check if username exists
    existing = await db.users.find_one({"username": user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    hashed_pw = hash_password(user_data.password)
    user_dict = {
        "username": user_data.username,
        "password": hashed_pw,
        "display_name": user_data.display_name,
        "role": user_data.role,
        "status": "active",
        "created_at": datetime.utcnow()
    }
    
    result = await db.users.insert_one(user_dict)
    user_dict["_id"] = str(result.inserted_id)
    return User(**user_dict)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"username": credentials.username})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    access_token = create_access_token(data={"sub": str(user["_id"])})
    user["_id"] = str(user["_id"])
    user_obj = User(**user)
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== PRODUCT ROUTES ====================

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate, current_user: User = Depends(get_current_user)):
    # Check if code exists
    existing = await db.products.find_one({"code": product.code})
    if existing:
        raise HTTPException(status_code=400, detail="Product code already exists")
    
    product_dict = product.dict()
    product_dict["created_at"] = datetime.utcnow()
    result = await db.products.insert_one(product_dict)
    product_dict["_id"] = str(result.inserted_id)
    return Product(**product_dict)

@api_router.get("/products", response_model=List[Product])
async def get_products(current_user: User = Depends(get_current_user)):
    products = await db.products.find({"is_active": True}).to_list(1000)
    return [Product(**{**p, "_id": str(p["_id"])}) for p in products]

# ==================== VEHICLE ROUTES ====================

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle: VehicleCreate, current_user: User = Depends(get_current_user)):
    vehicle_dict = vehicle.dict()
    vehicle_dict["created_at"] = datetime.utcnow()
    result = await db.vehicles.insert_one(vehicle_dict)
    vehicle_dict["_id"] = str(result.inserted_id)
    return Vehicle(**vehicle_dict)

@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(current_user: User = Depends(get_current_user)):
    vehicles = await db.vehicles.find().to_list(1000)
    return [Vehicle(**{**v, "_id": str(v["_id"])}) for v in vehicles]

# ==================== ACTIVITY ROUTES ====================

@api_router.post("/activities", response_model=Activity)
async def create_activity(activity_data: ActivityCreate, current_user: User = Depends(get_current_user)):
    activity_dict = activity_data.dict()
    activity_dict["operator_user_id"] = current_user.id
    activity_dict["operator_username"] = current_user.username
    activity_dict["created_at"] = datetime.utcnow()
    activity_dict["updated_at"] = datetime.utcnow()
    
    result = await db.activities.insert_one(activity_dict)
    activity_dict["_id"] = str(result.inserted_id)
    activity_dict["id"] = str(result.inserted_id)
    return Activity(**activity_dict)

@api_router.post("/activities/bulk", response_model=List[Activity])
async def sync_activities(activities: List[ActivityCreate], current_user: User = Depends(get_current_user)):
    """Bulk sync for offline activities"""
    synced_activities = []
    
    for activity_data in activities:
        # Check if local_id already exists to avoid duplicates
        if activity_data.local_id:
            existing = await db.activities.find_one({"local_id": activity_data.local_id})
            if existing:
                existing["_id"] = str(existing["_id"])
                existing["id"] = str(existing["_id"])
                synced_activities.append(Activity(**existing))
                continue
        
        activity_dict = activity_data.dict()
        activity_dict["operator_user_id"] = current_user.id
        activity_dict["operator_username"] = current_user.username
        activity_dict["status"] = ActivityStatus.SYNCED
        activity_dict["created_at"] = datetime.utcnow()
        activity_dict["updated_at"] = datetime.utcnow()
        
        result = await db.activities.insert_one(activity_dict)
        activity_dict["_id"] = str(result.inserted_id)
        activity_dict["id"] = str(result.inserted_id)
        synced_activities.append(Activity(**activity_dict))
    
    return synced_activities

@api_router.get("/activities", response_model=List[Activity])
async def get_activities(
    skip: int = 0,
    limit: int = 100,
    platform: Optional[Platform] = None,
    status: Optional[ActivityStatus] = None,
    current_user: User = Depends(get_current_user)
):
    query = {}
    if platform:
        query["platform"] = platform
    if status:
        query["status"] = status
    
    # Operators can only see their own activities
    if current_user.role == UserRole.OPERATOR:
        query["operator_user_id"] = current_user.id
    
    activities = await db.activities.find(query).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return [Activity(**{**a, "_id": str(a["_id"]), "id": str(a["_id"])}) for a in activities]

@api_router.get("/activities/{activity_id}", response_model=Activity)
async def get_activity(activity_id: str, current_user: User = Depends(get_current_user)):
    activity = await db.activities.find_one({"_id": ObjectId(activity_id)})
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    activity["_id"] = str(activity["_id"])
    activity["id"] = str(activity["_id"])
    return Activity(**activity)

@api_router.patch("/activities/{activity_id}", response_model=Activity)
async def update_activity(
    activity_id: str,
    update_data: ActivityUpdate,
    current_user: User = Depends(get_current_user)
):
    activity = await db.activities.find_one({"_id": ObjectId(activity_id)})
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    # Only supervisors and above can update activities
    if current_user.role == UserRole.OPERATOR and activity["operator_user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this activity")
    
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    await db.activities.update_one({"_id": ObjectId(activity_id)}, {"$set": update_dict})
    
    updated_activity = await db.activities.find_one({"_id": ObjectId(activity_id)})
    updated_activity["_id"] = str(updated_activity["_id"])
    return Activity(**updated_activity)

# ==================== DASHBOARD ROUTES ====================

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    # Get activities from last 24 hours for live bagging
    last_24h = datetime.utcnow() - timedelta(hours=24)
    
    # Live bagging by platform
    bp1_bagging = await db.activities.aggregate([
        {"$match": {
            "platform": Platform.BP1,
            "activity_type": {"$in": [
                ActivityType.BAGGING_STACKING_PLATFORM,
                ActivityType.BAGGING_DIRECT_TRUCK,
                ActivityType.BAGGING_DIRECT_WAGON
            ]},
            "created_at": {"$gte": last_24h}
        }},
        {"$group": {"_id": None, "total_mt": {"$sum": "$mt"}}}
    ]).to_list(1)
    
    bp2_bagging = await db.activities.aggregate([
        {"$match": {
            "platform": Platform.BP2,
            "activity_type": {"$in": [
                ActivityType.BAGGING_STACKING_PLATFORM,
                ActivityType.BAGGING_DIRECT_TRUCK,
                ActivityType.BAGGING_DIRECT_WAGON
            ]},
            "created_at": {"$gte": last_24h}
        }},
        {"$group": {"_id": None, "total_mt": {"$sum": "$mt"}}}
    ]).to_list(1)
    
    # Stock on platform (simplified calculation)
    bp1_stock = await db.activities.aggregate([
        {"$match": {"platform": Platform.BP1}},
        {"$group": {"_id": None, "total_bags": {"$sum": "$bags"}, "total_mt": {"$sum": "$mt"}}}
    ]).to_list(1)
    
    bp2_stock = await db.activities.aggregate([
        {"$match": {"platform": Platform.BP2}},
        {"$group": {"_id": None, "total_bags": {"$sum": "$bags"}, "total_mt": {"$sum": "$mt"}}}
    ]).to_list(1)
    
    # Exceptions count
    exceptions = await db.activities.count_documents({
        "$or": [
            {"off_spec_qty": {"$gt": 0}},
            {"return_reason": {"$ne": None}}
        ]
    })
    
    # Pending approvals
    pending = await db.activities.count_documents({"status": ActivityStatus.SUBMITTED})
    
    return DashboardStats(
        live_bagging_mt_bp1=bp1_bagging[0]["total_mt"] if bp1_bagging else 0.0,
        live_bagging_mt_bp2=bp2_bagging[0]["total_mt"] if bp2_bagging else 0.0,
        stock_bags_bp1=bp1_stock[0]["total_bags"] if bp1_stock else 0,
        stock_bags_bp2=bp2_stock[0]["total_bags"] if bp2_stock else 0,
        stock_mt_bp1=bp1_stock[0]["total_mt"] if bp1_stock else 0.0,
        stock_mt_bp2=bp2_stock[0]["total_mt"] if bp2_stock else 0.0,
        exceptions_count=exceptions,
        pending_approvals=pending
    )

@api_router.get("/reports/shift-summary")
async def get_shift_summary(
    date: str,
    shift: Optional[Shift] = None,
    platform: Optional[Platform] = None,
    current_user: User = Depends(get_current_user)
):
    """Get shift-wise bagging and loading summary"""
    try:
        target_date = datetime.fromisoformat(date)
    except:
        raise HTTPException(status_code=400, detail="Invalid date format. Use ISO format.")
    
    query = {
        "created_at": {
            "$gte": target_date,
            "$lt": target_date + timedelta(days=1)
        }
    }
    
    if shift:
        query["shift"] = shift
    if platform:
        query["platform"] = platform
    
    activities = await db.activities.find(query).to_list(10000)
    
    # Aggregate by shift and activity type
    summary = {}
    for activity in activities:
        key = f"{activity['shift']}_{activity['platform']}_{activity['activity_type']}"
        if key not in summary:
            summary[key] = {
                "shift": activity["shift"],
                "platform": activity["platform"],
                "activity_type": activity["activity_type"],
                "total_bags": 0,
                "total_mt": 0.0,
                "count": 0
            }
        summary[key]["total_bags"] += activity["bags"]
        summary[key]["total_mt"] += activity["mt"]
        summary[key]["count"] += 1
    
    return {"date": date, "summary": list(summary.values())}

# ==================== UTILITY ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Industrial Logistics API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
