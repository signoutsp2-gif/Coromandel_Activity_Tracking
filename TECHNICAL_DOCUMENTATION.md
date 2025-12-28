# Technical Documentation
## Coromandel International KKD Plant - Digital Logistics System

---

## 📑 Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [API Documentation](#api-documentation)
5. [Frontend Architecture](#frontend-architecture)
6. [Offline Sync Strategy](#offline-sync-strategy)
7. [Security](#security)
8. [Deployment](#deployment)
9. [Monitoring & Logging](#monitoring--logging)

---

## 🏗️ Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────┐
│           USERS                                  │
├─────────────────┬───────────────────────────────┤
│  Operators      │  Supervisors/Managers         │
│  (Mobile App)   │  (Web Portal)                 │
└────────┬────────┴──────────┬────────────────────┘
         │                   │
         ▼                   ▼
┌─────────────────────────────────────────────────┐
│        Expo Router (React Native)                │
│  - Mobile screens (iOS/Android)                  │
│  - Web screens (Browser)                         │
│  - Offline-first storage (AsyncStorage)          │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────┐
│        FastAPI Backend (Python)                  │
│  - REST API endpoints                            │
│  - JWT authentication                            │
│  - Business logic                                │
│  - Data aggregation                              │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────┐
│        MongoDB Database                          │
│  - Document storage                              │
│  - Indexes for performance                       │
│  - Aggregation pipelines                         │
└─────────────────────────────────────────────────┘
```

### Design Principles

1. **Offline-First**: Mobile app works without connectivity
2. **Real-Time**: Dashboard updates every 30 seconds
3. **Role-Based**: Different views for different users
4. **Mobile-First**: Touch-friendly, responsive design
5. **Scalable**: MongoDB handles growing data volumes

---

## 💻 Technology Stack

### Frontend
- **Framework**: Expo SDK 54 + React Native 0.79
- **Routing**: Expo Router 5.1 (file-based)
- **State Management**: React Hooks + AsyncStorage
- **Charts**: react-native-chart-kit + react-native-svg
- **Forms**: React Native built-in components
- **Date**: date-fns
- **HTTP**: Fetch API / Axios

### Backend
- **Framework**: FastAPI 0.115+
- **Language**: Python 3.11+
- **Database Driver**: Motor (async MongoDB)
- **Authentication**: PyJWT + bcrypt
- **CORS**: Starlette middleware
- **Server**: Uvicorn (ASGI)

### Database
- **Database**: MongoDB 6.0+
- **Collections**: users, activities, products, vehicles
- **Indexes**: Optimized for queries

### DevOps
- **Process Manager**: Supervisord
- **Reverse Proxy**: Nginx (ingress)
- **Container**: Docker/Kubernetes

---

## 🗄️ Database Schema

### Collections

#### 1. users
```javascript
{
  _id: ObjectId,
  username: String (unique, required),
  password: String (hashed, required),
  display_name: String (required),
  role: Enum [OPERATOR, SUPERVISOR, MANAGER, ADMIN],
  status: String (default: "active"),
  created_at: DateTime
}
```

**Indexes:**
- `username` (unique)
- `role`

---

#### 2. products
```javascript
{
  _id: ObjectId,
  code: String (unique, required),
  name: String (required),
  is_active: Boolean (default: true),
  created_at: DateTime
}
```

**Indexes:**
- `code` (unique)
- `is_active`

---

#### 3. vehicles
```javascript
{
  _id: ObjectId,
  type: Enum [TRUCK, WAGON],
  identifier: String (unique, required),
  metadata: Object (optional),
  created_at: DateTime
}
```

**Indexes:**
- `identifier` (unique)
- `type`

---

#### 4. activities (Main Collection)
```javascript
{
  _id: ObjectId,
  activity_type: Enum [17 types],
  product_code: String (required),
  product_name: String (required),
  bags: Integer (required, >0),
  mt: Float (required, >0),
  platform: Enum [BP1, BP2] (required),
  bay_no: String (required),
  vehicle_identifier: String (optional),
  operator_user_id: ObjectId (required),
  operator_username: String (required),
  shift: Enum [A, B, C] (required),
  start_ts: DateTime (required),
  end_ts: DateTime (optional),
  off_spec_qty: Float (optional),
  return_reason: String (optional),
  dispatch_plan_ref_id: String (optional),
  status: Enum [DRAFT, SUBMITTED, SYNCED, APPROVED, CORRECTED],
  local_id: String (optional, for offline sync),
  created_at: DateTime,
  updated_at: DateTime,
  correction_reason: String (optional)
}
```

**Indexes:**
- `operator_user_id`
- `platform`
- `status`
- `created_at` (descending)
- `activity_type`
- `local_id` (sparse, unique)

**Compound Indexes:**
- `{platform: 1, created_at: -1}`
- `{status: 1, created_at: -1}`

---

### 17 Activity Types (ENUM)

```python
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
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:8001/api
```

### Authentication
All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

---

### Endpoints

#### Authentication

**POST /auth/register**
```json
Request:
{
  "username": "operator1",
  "password": "test123",
  "display_name": "John Doe",
  "role": "OPERATOR"
}

Response:
{
  "id": "507f1f77bcf86cd799439011",
  "username": "operator1",
  "display_name": "John Doe",
  "role": "OPERATOR",
  "status": "active",
  "created_at": "2025-01-15T10:00:00Z"
}
```

**POST /auth/login**
```json
Request:
{
  "username": "operator1",
  "password": "test123"
}

Response:
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "operator1",
    "display_name": "John Doe",
    "role": "OPERATOR"
  }
}
```

**GET /auth/me**
```json
Headers: Authorization: Bearer <token>

Response:
{
  "id": "507f1f77bcf86cd799439011",
  "username": "operator1",
  "display_name": "John Doe",
  "role": "OPERATOR",
  "status": "active"
}
```

---

#### Products

**POST /products**
```json
Request:
{
  "code": "UREA-50",
  "name": "Urea 50kg Bags",
  "is_active": true
}

Response:
{
  "id": "507f1f77bcf86cd799439012",
  "code": "UREA-50",
  "name": "Urea 50kg Bags",
  "is_active": true,
  "created_at": "2025-01-15T10:00:00Z"
}
```

**GET /products**
```json
Response:
[
  {
    "id": "507f1f77bcf86cd799439012",
    "code": "UREA-50",
    "name": "Urea 50kg Bags",
    "is_active": true,
    "created_at": "2025-01-15T10:00:00Z"
  }
]
```

---

#### Activities

**POST /activities**
```json
Request:
{
  "activity_type": "3_BAGGING_STACKING_PLATFORM",
  "product_code": "UREA-50",
  "product_name": "Urea 50kg Bags",
  "bags": 500,
  "mt": 25.0,
  "platform": "BP1",
  "bay_no": "B01",
  "shift": "A",
  "start_ts": "2025-01-15T08:00:00Z",
  "end_ts": "2025-01-15T10:00:00Z",
  "status": "SUBMITTED"
}

Response:
{
  "id": "507f1f77bcf86cd799439013",
  "activity_type": "3_BAGGING_STACKING_PLATFORM",
  "product_code": "UREA-50",
  "product_name": "Urea 50kg Bags",
  "bags": 500,
  "mt": 25.0,
  "platform": "BP1",
  "bay_no": "B01",
  "operator_user_id": "507f1f77bcf86cd799439011",
  "operator_username": "operator1",
  "shift": "A",
  "start_ts": "2025-01-15T08:00:00Z",
  "end_ts": "2025-01-15T10:00:00Z",
  "status": "SUBMITTED",
  "created_at": "2025-01-15T10:05:00Z"
}
```

**GET /activities**
```
Query Parameters:
- skip: int (default: 0)
- limit: int (default: 100)
- platform: BP1 | BP2 | null
- status: DRAFT | SUBMITTED | SYNCED | APPROVED | CORRECTED | null

Example: /activities?platform=BP1&limit=50
```

**POST /activities/bulk** (Offline Sync)
```json
Request:
[
  {
    "activity_type": "3_BAGGING_STACKING_PLATFORM",
    "product_code": "UREA-50",
    "product_name": "Urea 50kg Bags",
    "bags": 500,
    "mt": 25.0,
    "platform": "BP1",
    "bay_no": "B01",
    "shift": "A",
    "start_ts": "2025-01-15T08:00:00Z",
    "status": "SUBMITTED",
    "local_id": "local_1234567890_abc"
  }
]

Response:
[
  {
    "id": "507f1f77bcf86cd799439013",
    // ... full activity object
  }
]
```

---

#### Dashboard

**GET /dashboard/stats**
```json
Response:
{
  "live_bagging_mt_bp1": 234.5,
  "live_bagging_mt_bp2": 132.0,
  "stock_bags_bp1": 5770,
  "stock_bags_bp2": 4340,
  "stock_mt_bp1": 2467.0,
  "stock_mt_bp2": 217.0,
  "exceptions_count": 5,
  "pending_approvals": 6
}
```

---

#### Reports

**GET /reports/shift-summary**
```
Query Parameters:
- date: YYYY-MM-DD (required)
- shift: A | B | C | null
- platform: BP1 | BP2 | null

Example: /reports/shift-summary?date=2025-01-15&platform=BP1
```

```json
Response:
{
  "date": "2025-01-15",
  "summary": [
    {
      "shift": "A",
      "platform": "BP1",
      "activity_type": "3_BAGGING_STACKING_PLATFORM",
      "total_bags": 1500,
      "total_mt": 75.0,
      "count": 3
    }
  ]
}
```

---

## 🎨 Frontend Architecture

### File Structure

```
frontend/
├── app/
│   ├── index.tsx              # Auto-redirect
│   ├── login.tsx              # Login screen
│   ├── register.tsx           # Registration
│   ├── dashboard.tsx          # Operator dashboard
│   ├── operator/
│   │   ├── home.tsx           # Activity selection
│   │   └── activity.tsx       # Activity form
│   └── portal/
│       ├── index.tsx          # Portal dashboard
│       ├── activities.tsx     # All activities
│       ├── reports.tsx        # Reports
│       ├── products.tsx       # Products & vehicles
│       └── settings.tsx       # Settings
├── assets/
├── node_modules/
├── package.json
└── app.json
```

### Routing

Expo Router uses file-based routing:
- `/` → `app/index.tsx`
- `/login` → `app/login.tsx`
- `/operator/home` → `app/operator/home.tsx`
- `/portal` → `app/portal/index.tsx`

### State Management

**AsyncStorage** for:
- JWT token
- User information
- Offline activity queue

**React Hooks** for:
- Component state (useState)
- Side effects (useEffect)
- Navigation (useRouter)

---

## 🔄 Offline Sync Strategy

### Mobile App Offline Flow

```
1. User creates activity
   ↓
2. Save to AsyncStorage immediately
   ↓
3. Add to sync queue with local_id
   ↓
4. Show "Pending Sync" badge
   ↓
5. Background job checks network every 60s
   ↓
6. If online: POST /activities/bulk
   ↓
7. On success: Update badge to "Synced"
   ↓
8. Remove from queue
```

### Conflict Resolution

**Last-Write-Wins** strategy:
- Server timestamp is source of truth
- Supervisor corrections create audit trail
- Original activity preserved
- Correction logged separately

### Duplicate Prevention

**local_id** field:
- Generated on client: `local_${timestamp}_${random}`
- Checked on server before insert
- Returns existing if found

---

## 🔐 Security

### Authentication

**JWT Tokens:**
- Algorithm: HS256
- Expiry: 7 days
- Secret: Environment variable

**Password Hashing:**
- Algorithm: bcrypt
- Salt rounds: Auto-generated

### Authorization

**Role-Based Access Control:**
- Operators: Create activities only
- Supervisors: Review, approve, correct
- Managers: View reports, dashboards
- Admin: All permissions

### API Security

**CORS:**
- Allowed origins: All (*) for POC
- Production: Whitelist specific domains

**Input Validation:**
- Pydantic models
- Type checking
- Range validation

---

## 🚀 Deployment

### Environment Variables

**Backend (.env):**
```bash
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
JWT_SECRET_KEY=your-secret-key
```

**Frontend (.env):**
```bash
EXPO_PUBLIC_BACKEND_URL=https://your-api-url.com
```

### Services

**Supervisor Configuration:**
```ini
[program:backend]
command=uvicorn server:app --host 0.0.0.0 --port 8001 --reload
directory=/app/backend

[program:expo]
command=yarn start
directory=/app/frontend
```

### Production Checklist

- [ ] Change JWT secret key
- [ ] Configure MongoDB authentication
- [ ] Set up proper CORS whitelist
- [ ] Enable HTTPS
- [ ] Set up backup strategy
- [ ] Configure monitoring
- [ ] Set up logging
- [ ] Load test APIs
- [ ] Security audit

---

## 📊 Monitoring & Logging

### Backend Logging

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
```

### Key Metrics to Monitor

1. **API Performance**
   - Response times
   - Error rates
   - Request volume

2. **Database**
   - Query performance
   - Connection pool
   - Storage usage

3. **Sync Status**
   - Pending sync count
   - Sync failures
   - Average sync latency

4. **User Activity**
   - Active users
   - Activities per hour
   - Exception rate

---

## 📈 Performance Optimization

### Database Indexes

Critical indexes for performance:
```javascript
// Activities collection
db.activities.createIndex({ "platform": 1, "created_at": -1 })
db.activities.createIndex({ "status": 1, "created_at": -1 })
db.activities.createIndex({ "operator_user_id": 1 })
db.activities.createIndex({ "local_id": 1 }, { unique: true, sparse: true })

// Products collection
db.products.createIndex({ "code": 1 }, { unique: true })

// Vehicles collection
db.vehicles.createIndex({ "identifier": 1 }, { unique: true })
```

### Aggregation Pipeline Optimization

**Dashboard Stats:**
- Use `$match` early to filter data
- Limit date range to last 24 hours
- Use indexes for platform filtering

---

## 🧪 Testing

### Manual API Testing

```bash
# Health check
curl http://localhost:8001/api/health

# Register user
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123","display_name":"Test User","role":"OPERATOR"}'

# Login
curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123"}'

# Get activities (with token)
curl http://localhost:8001/api/activities \
  -H "Authorization: Bearer <token>"
```

---

## 📝 Version History

**v1.0.0** - December 2025
- Initial POC release
- 17 activity types
- Offline-first mobile app
- Web portal with dashboards
- JWT authentication
- Real-time analytics

---

## 🔮 Future Enhancements

1. **Advanced Analytics**
   - Trend analysis
   - Operator performance metrics
   - Predictive maintenance

2. **Integration**
   - ERP system connection
   - Email notifications
   - SMS alerts

3. **Features**
   - Photo capture for exceptions
   - Digital signatures
   - Barcode scanning
   - GPS tracking

4. **Reporting**
   - Custom date ranges
   - Excel export with formatting
   - Scheduled reports
   - Email delivery

---

**Technical Documentation v1.0**
**Coromandel International - KKD Plant**
**Last Updated: December 2025**
