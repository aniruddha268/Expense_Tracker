from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    created_at: datetime

    class Config: 
        orm_mode  = True

class ExpenseCreate(BaseModel):
    amount: float
    category: str
    description: Optional[str] = None

class ExpenseOut(BaseModel):
    id:int
    amount: float
    category: str
    description: Optional[str] = None
    created_at: datetime
    owner_id: int

    class Config: 
        orm_mode = True

class UpdateExpense(BaseModel):
    amount: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None

class CategorySummary(BaseModel):
    category: str
    total: float

class MonthlyTrend(BaseModel):
    month: int
    year: int
    total: float