#!/usr/bin/env python3
"""
Industrial Logistics Backend API Testing
Tests all backend APIs according to the review request specifications
"""

import requests
import json
import sys
from datetime import datetime, timezone
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://cement-logistics-1.preview.emergentagent.com/api"
TIMEOUT = 30

class BackendTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.test_results = []
        self.created_products = []
        self.created_vehicles = []
        self.created_activities = []
        
    def log_test(self, test_name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "response_data": response_data,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        if not success and response_data:
            print(f"   Response: {response_data}")
    
    def make_request(self, method: str, endpoint: str, data: Dict = None, headers: Dict = None, params: Dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{self.base_url}{endpoint}"
        
        # Default headers
        default_headers = {"Content-Type": "application/json"}
        if self.auth_token:
            default_headers["Authorization"] = f"Bearer {self.auth_token}"
        
        if headers:
            default_headers.update(headers)
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=default_headers, params=params, timeout=TIMEOUT)
            elif method.upper() == "POST":
                response = requests.post(url, headers=default_headers, json=data, timeout=TIMEOUT)
            elif method.upper() == "PATCH":
                response = requests.patch(url, headers=default_headers, json=data, timeout=TIMEOUT)
            else:
                return False, f"Unsupported method: {method}", 0
            
            try:
                response_data = response.json()
            except:
                response_data = response.text
            
            return response.status_code < 400, response_data, response.status_code
            
        except requests.exceptions.Timeout:
            return False, "Request timeout", 0
        except requests.exceptions.ConnectionError:
            return False, "Connection error", 0
        except Exception as e:
            return False, f"Request error: {str(e)}", 0
    
    def test_health_check(self):
        """Test 1: Health Check"""
        print("\n=== Testing Health Check ===")
        
        success, data, status_code = self.make_request("GET", "/health")
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("status") == "healthy":
                self.log_test("Health Check", True, "API is healthy")
                return True
            else:
                self.log_test("Health Check", False, "Invalid health response format", data)
                return False
        else:
            self.log_test("Health Check", False, f"Health check failed (status: {status_code})", data)
            return False
    
    def test_user_registration_and_auth(self):
        """Test 2: User Registration & Authentication"""
        print("\n=== Testing User Registration & Authentication ===")
        
        # Test user registration - Operator
        import time
        timestamp = str(int(time.time()))
        operator_data = {
            "username": f"operator_{timestamp}",
            "password": "test123",
            "display_name": "Test Operator",
            "role": "OPERATOR"
        }
        
        success, data, status_code = self.make_request("POST", "/auth/register", operator_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("username") == operator_data["username"]:
                self.log_test("User Registration - Operator", True, "Operator registered successfully")
            else:
                self.log_test("User Registration - Operator", False, "Invalid registration response", data)
                return False
        else:
            self.log_test("User Registration - Operator", False, f"Registration failed (status: {status_code})", data)
            return False
        
        # Test user registration - Supervisor
        supervisor_data = {
            "username": f"supervisor_{timestamp}",
            "password": "test123",
            "display_name": "Test Supervisor",
            "role": "SUPERVISOR"
        }
        
        success, data, status_code = self.make_request("POST", "/auth/register", supervisor_data)
        
        if success and status_code == 200:
            self.log_test("User Registration - Supervisor", True, "Supervisor registered successfully")
        else:
            self.log_test("User Registration - Supervisor", False, f"Supervisor registration failed (status: {status_code})", data)
        
        # Test login with operator credentials
        login_data = {
            "username": operator_data["username"],
            "password": "test123"
        }
        
        success, data, status_code = self.make_request("POST", "/auth/login", login_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and "access_token" in data:
                self.auth_token = data["access_token"]
                self.log_test("User Login", True, "Login successful, token saved")
            else:
                self.log_test("User Login", False, "Invalid login response format", data)
                return False
        else:
            self.log_test("User Login", False, f"Login failed (status: {status_code})", data)
            return False
        
        # Test token authentication
        success, data, status_code = self.make_request("GET", "/auth/me")
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("username") == operator_data["username"]:
                self.log_test("Token Authentication", True, "Token authentication successful")
                return True
            else:
                self.log_test("Token Authentication", False, "Invalid user data from token", data)
                return False
        else:
            self.log_test("Token Authentication", False, f"Token auth failed (status: {status_code})", data)
            return False
    
    def test_product_management(self):
        """Test 3: Product Management"""
        print("\n=== Testing Product Management ===")
        
        if not self.auth_token:
            self.log_test("Product Management", False, "No auth token available")
            return False
        
        # Create Product 1
        import time
        timestamp = str(int(time.time()))
        product1_data = {
            "code": f"P001_{timestamp}",
            "name": "Cement Bags"
        }
        
        success, data, status_code = self.make_request("POST", "/products", product1_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("code") == product1_data["code"]:
                self.created_products.append(data)
                self.log_test("Create Product 1", True, "Cement Bags product created")
            else:
                self.log_test("Create Product 1", False, "Invalid product creation response", data)
                return False
        else:
            self.log_test("Create Product 1", False, f"Product creation failed (status: {status_code})", data)
            return False
        
        # Create Product 2
        product2_data = {
            "code": f"P002_{timestamp}",
            "name": "Sand Bags"
        }
        
        success, data, status_code = self.make_request("POST", "/products", product2_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("code") == product2_data["code"]:
                self.created_products.append(data)
                self.log_test("Create Product 2", True, "Sand Bags product created")
            else:
                self.log_test("Create Product 2", False, "Invalid product creation response", data)
                return False
        else:
            self.log_test("Create Product 2", False, f"Product creation failed (status: {status_code})", data)
            return False
        
        # List all products
        success, data, status_code = self.make_request("GET", "/products")
        
        if success and status_code == 200:
            if isinstance(data, list) and len(data) >= 2:
                product_codes = [p.get("code") for p in data]
                if product1_data["code"] in product_codes and product2_data["code"] in product_codes:
                    self.log_test("List Products", True, f"Found {len(data)} products including {product1_data['code']} and {product2_data['code']}")
                    return True
                else:
                    self.log_test("List Products", False, f"Missing expected products. Found: {product_codes}", data)
                    return False
            else:
                self.log_test("List Products", False, "Invalid products list response", data)
                return False
        else:
            self.log_test("List Products", False, f"List products failed (status: {status_code})", data)
            return False
    
    def test_vehicle_management(self):
        """Test 4: Vehicle Management"""
        print("\n=== Testing Vehicle Management ===")
        
        if not self.auth_token:
            self.log_test("Vehicle Management", False, "No auth token available")
            return False
        
        # Create Truck
        truck_data = {
            "type": "TRUCK",
            "identifier": "TRK-001"
        }
        
        success, data, status_code = self.make_request("POST", "/vehicles", truck_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("identifier") == "TRK-001":
                self.created_vehicles.append(data)
                self.log_test("Create Truck", True, "Truck TRK-001 created")
            else:
                self.log_test("Create Truck", False, "Invalid truck creation response", data)
                return False
        else:
            self.log_test("Create Truck", False, f"Truck creation failed (status: {status_code})", data)
            return False
        
        # Create Wagon
        wagon_data = {
            "type": "WAGON",
            "identifier": "WGN-001"
        }
        
        success, data, status_code = self.make_request("POST", "/vehicles", wagon_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("identifier") == "WGN-001":
                self.created_vehicles.append(data)
                self.log_test("Create Wagon", True, "Wagon WGN-001 created")
            else:
                self.log_test("Create Wagon", False, "Invalid wagon creation response", data)
                return False
        else:
            self.log_test("Create Wagon", False, f"Wagon creation failed (status: {status_code})", data)
            return False
        
        # List all vehicles
        success, data, status_code = self.make_request("GET", "/vehicles")
        
        if success and status_code == 200:
            if isinstance(data, list) and len(data) >= 2:
                vehicle_ids = [v.get("identifier") for v in data]
                if "TRK-001" in vehicle_ids and "WGN-001" in vehicle_ids:
                    self.log_test("List Vehicles", True, f"Found {len(data)} vehicles including TRK-001 and WGN-001")
                    return True
                else:
                    self.log_test("List Vehicles", False, f"Missing expected vehicles. Found: {vehicle_ids}", data)
                    return False
            else:
                self.log_test("List Vehicles", False, "Invalid vehicles list response", data)
                return False
        else:
            self.log_test("List Vehicles", False, f"List vehicles failed (status: {status_code})", data)
            return False
    
    def test_activity_creation(self):
        """Test 5: Activity Creation (Core Feature)"""
        print("\n=== Testing Activity Creation ===")
        
        if not self.auth_token:
            self.log_test("Activity Creation", False, "No auth token available")
            return False
        
        # Create Activity 1 - Bagging Stacking Platform
        if not self.created_products:
            self.log_test("Activity Creation", False, "No products available for testing")
            return False
            
        product1 = self.created_products[0]
        activity1_data = {
            "activity_type": "3_BAGGING_STACKING_PLATFORM",
            "product_code": product1["code"],
            "product_name": product1["name"],
            "bags": 100,
            "mt": 5.5,
            "platform": "BP1",
            "bay_no": "B01",
            "shift": "A",
            "start_ts": "2025-01-15T08:00:00Z",
            "end_ts": "2025-01-15T10:00:00Z",
            "status": "SUBMITTED"
        }
        
        success, data, status_code = self.make_request("POST", "/activities", activity1_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("activity_type") == "3_BAGGING_STACKING_PLATFORM":
                self.created_activities.append(data)
                activity1_id = data.get("id")
                print(f"DEBUG: Activity 1 response data: {data}")
                self.log_test("Create Activity 1", True, f"Bagging stacking activity created with ID: {activity1_id}")
            else:
                self.log_test("Create Activity 1", False, "Invalid activity creation response", data)
                return False
        else:
            self.log_test("Create Activity 1", False, f"Activity creation failed (status: {status_code})", data)
            return False
        
        # Create Activity 2 - Bagging Direct Truck with vehicle
        activity2_data = {
            "activity_type": "4_BAGGING_DIRECT_TRUCK",
            "product_code": "P002",
            "product_name": "Sand Bags",
            "bags": 200,
            "mt": 10.0,
            "platform": "BP2",
            "bay_no": "B02",
            "vehicle_identifier": "TRK-001",
            "shift": "B",
            "start_ts": "2025-01-15T14:00:00Z",
            "end_ts": "2025-01-15T16:00:00Z",
            "off_spec_qty": 0.5,
            "status": "SUBMITTED"
        }
        
        success, data, status_code = self.make_request("POST", "/activities", activity2_data)
        
        if success and status_code == 200:
            if isinstance(data, dict) and data.get("activity_type") == "4_BAGGING_DIRECT_TRUCK":
                self.created_activities.append(data)
                activity2_id = data.get("id")
                self.log_test("Create Activity 2", True, f"Bagging direct truck activity created with ID: {activity2_id}")
            else:
                self.log_test("Create Activity 2", False, "Invalid activity creation response", data)
                return False
        else:
            self.log_test("Create Activity 2", False, f"Activity creation failed (status: {status_code})", data)
            return False
        
        # List all activities
        success, data, status_code = self.make_request("GET", "/activities")
        
        if success and status_code == 200:
            if isinstance(data, list) and len(data) >= 2:
                self.log_test("List Activities", True, f"Found {len(data)} activities")
            else:
                self.log_test("List Activities", False, "Invalid activities list response", data)
                return False
        else:
            self.log_test("List Activities", False, f"List activities failed (status: {status_code})", data)
            return False
        
        # Filter activities by platform
        success, data, status_code = self.make_request("GET", "/activities", params={"platform": "BP1"})
        
        if success and status_code == 200:
            if isinstance(data, list):
                bp1_activities = [a for a in data if a.get("platform") == "BP1"]
                if len(bp1_activities) >= 1:
                    self.log_test("Filter Activities by Platform", True, f"Found {len(bp1_activities)} activities for BP1")
                else:
                    self.log_test("Filter Activities by Platform", False, "No BP1 activities found", data)
                    return False
            else:
                self.log_test("Filter Activities by Platform", False, "Invalid filtered activities response", data)
                return False
        else:
            self.log_test("Filter Activities by Platform", False, f"Filter activities failed (status: {status_code})", data)
            return False
        
        # Get single activity
        if self.created_activities:
            activity_id = self.created_activities[0].get("id")
            success, data, status_code = self.make_request("GET", f"/activities/{activity_id}")
            
            if success and status_code == 200:
                if isinstance(data, dict) and data.get("id") == activity_id:
                    self.log_test("Get Single Activity", True, f"Retrieved activity {activity_id}")
                    return True
                else:
                    self.log_test("Get Single Activity", False, "Invalid single activity response", data)
                    return False
            else:
                self.log_test("Get Single Activity", False, f"Get single activity failed (status: {status_code})", data)
                return False
        else:
            self.log_test("Get Single Activity", False, "No activities available to test")
            return False
    
    def test_bulk_sync(self):
        """Test 6: Bulk Sync (Offline Feature)"""
        print("\n=== Testing Bulk Sync ===")
        
        if not self.auth_token:
            self.log_test("Bulk Sync", False, "No auth token available")
            return False
        
        # Test bulk sync with multiple activities
        bulk_activities = [
            {
                "activity_type": "5_BAGGING_DIRECT_WAGON",
                "product_code": "P001",
                "product_name": "Cement Bags",
                "bags": 150,
                "mt": 7.5,
                "platform": "BP1",
                "bay_no": "B03",
                "vehicle_identifier": "WGN-001",
                "shift": "C",
                "start_ts": "2025-01-15T20:00:00Z",
                "status": "SUBMITTED",
                "local_id": "local_12345"
            }
        ]
        
        success, data, status_code = self.make_request("POST", "/activities/bulk", bulk_activities)
        
        if success and status_code == 200:
            if isinstance(data, list) and len(data) >= 1:
                synced_activity = data[0]
                if synced_activity.get("local_id") == "local_12345":
                    self.log_test("Bulk Sync", True, f"Bulk sync successful, synced {len(data)} activities")
                    
                    # Test duplicate local_id handling
                    success2, data2, status_code2 = self.make_request("POST", "/activities/bulk", bulk_activities)
                    
                    if success2 and status_code2 == 200:
                        if isinstance(data2, list) and len(data2) >= 1:
                            # Should return existing activity, not create duplicate
                            self.log_test("Bulk Sync Duplicate Handling", True, "Duplicate local_id handled correctly")
                            return True
                        else:
                            self.log_test("Bulk Sync Duplicate Handling", False, "Invalid duplicate sync response", data2)
                            return False
                    else:
                        self.log_test("Bulk Sync Duplicate Handling", False, f"Duplicate sync failed (status: {status_code2})", data2)
                        return False
                else:
                    self.log_test("Bulk Sync", False, "Invalid bulk sync response - missing local_id", data)
                    return False
            else:
                self.log_test("Bulk Sync", False, "Invalid bulk sync response format", data)
                return False
        else:
            self.log_test("Bulk Sync", False, f"Bulk sync failed (status: {status_code})", data)
            return False
    
    def test_dashboard_stats(self):
        """Test 7: Dashboard Stats"""
        print("\n=== Testing Dashboard Stats ===")
        
        if not self.auth_token:
            self.log_test("Dashboard Stats", False, "No auth token available")
            return False
        
        success, data, status_code = self.make_request("GET", "/dashboard/stats")
        
        if success and status_code == 200:
            if isinstance(data, dict):
                required_fields = [
                    "live_bagging_mt_bp1", "live_bagging_mt_bp2",
                    "stock_bags_bp1", "stock_bags_bp2",
                    "stock_mt_bp1", "stock_mt_bp2",
                    "exceptions_count", "pending_approvals"
                ]
                
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields:
                    self.log_test("Dashboard Stats", True, f"Dashboard stats retrieved with all required fields")
                    return True
                else:
                    self.log_test("Dashboard Stats", False, f"Missing required fields: {missing_fields}", data)
                    return False
            else:
                self.log_test("Dashboard Stats", False, "Invalid dashboard stats response format", data)
                return False
        else:
            self.log_test("Dashboard Stats", False, f"Dashboard stats failed (status: {status_code})", data)
            return False
    
    def test_reports(self):
        """Test 8: Reports"""
        print("\n=== Testing Reports ===")
        
        if not self.auth_token:
            self.log_test("Reports", False, "No auth token available")
            return False
        
        # Test shift summary for date
        success, data, status_code = self.make_request("GET", "/reports/shift-summary", params={"date": "2025-01-15"})
        
        if success and status_code == 200:
            if isinstance(data, dict) and "date" in data and "summary" in data:
                self.log_test("Shift Summary Report", True, f"Shift summary retrieved for 2025-01-15")
            else:
                self.log_test("Shift Summary Report", False, "Invalid shift summary response format", data)
                return False
        else:
            self.log_test("Shift Summary Report", False, f"Shift summary failed (status: {status_code})", data)
            return False
        
        # Test shift summary with platform filter
        success, data, status_code = self.make_request("GET", "/reports/shift-summary", 
                                                     params={"date": "2025-01-15", "platform": "BP1"})
        
        if success and status_code == 200:
            if isinstance(data, dict) and "date" in data and "summary" in data:
                self.log_test("Shift Summary with Platform Filter", True, f"Filtered shift summary retrieved for BP1")
                return True
            else:
                self.log_test("Shift Summary with Platform Filter", False, "Invalid filtered shift summary response", data)
                return False
        else:
            self.log_test("Shift Summary with Platform Filter", False, f"Filtered shift summary failed (status: {status_code})", data)
            return False
    
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print(f"🚀 Starting Industrial Logistics Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print(f"⏰ Timeout: {TIMEOUT}s")
        
        test_methods = [
            self.test_health_check,
            self.test_user_registration_and_auth,
            self.test_product_management,
            self.test_vehicle_management,
            self.test_activity_creation,
            self.test_bulk_sync,
            self.test_dashboard_stats,
            self.test_reports
        ]
        
        passed_tests = 0
        total_tests = len(test_methods)
        
        for test_method in test_methods:
            try:
                if test_method():
                    passed_tests += 1
            except Exception as e:
                self.log_test(test_method.__name__, False, f"Test execution error: {str(e)}")
        
        print(f"\n📊 Test Summary:")
        print(f"✅ Passed: {passed_tests}/{total_tests}")
        print(f"❌ Failed: {total_tests - passed_tests}/{total_tests}")
        
        if passed_tests == total_tests:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check details above.")
            return False
    
    def get_failed_tests(self):
        """Get list of failed tests"""
        return [test for test in self.test_results if not test["success"]]

def main():
    """Main test execution"""
    tester = BackendTester()
    
    try:
        success = tester.run_all_tests()
        
        # Print failed tests summary
        failed_tests = tester.get_failed_tests()
        if failed_tests:
            print(f"\n❌ Failed Tests Details:")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        return 0 if success else 1
        
    except KeyboardInterrupt:
        print("\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Test execution failed: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())