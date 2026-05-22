from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
# from app.database import get_db, engine
from  . import models, schemas, utils, oauth2, database
from typing import List, Optional
from sqlalchemy import func, extract
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
models.Base.metadata.create_all(bind=database.engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # allow all (for development)
    allow_credentials=False, # Must be False when allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root(db: Session = Depends(database.get_db)):
    return {"message": "server online and db created"}

@app.post("/users", response_model=schemas.UserOut)
def createUser(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    new_user = models.DBUser(
        email = user.email,
        password = utils.hash_password(user.password)
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user
@app.post("/login")
def loginUser(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    found_user = db.query(models.DBUser).filter(models.DBUser.email==user.email).first()
    if found_user is None:
        raise HTTPException(status_code= status.HTTP_403_FORBIDDEN, detail="Invalid Credentials")
    if not utils.verify_password(user.password, found_user.password):
        raise HTTPException(status_code= status.HTTP_403_FORBIDDEN, detail="Invalid Credentials")
    
    access_token = oauth2.create_access_token(data = {"user_id": found_user.id})
    
    return {"access_token": access_token,
            "token_type": "bearer"
            }

@app.get("/me")
def get_me(user = Depends(oauth2.get_current_user)):
    return user

@app.post("/expense", response_model=schemas.ExpenseOut)
def createExpense(expense: schemas.ExpenseCreate, current_user = Depends(oauth2.get_current_user), db: Session = Depends(database.get_db)):
    new_expense = models.Expense(
        amount= expense.amount,
        category= expense.category,
        description = expense.description,
        owner_id = current_user.id
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense

@app.get("/expense", response_model=List[schemas.ExpenseOut])
def getExpenses(current_user= Depends(oauth2.get_current_user), db: Session = Depends(database.get_db)):
    expenses = db.query(models.Expense).filter(models.Expense.owner_id == current_user.id).all()
    return expenses

@app.get("/expense/analytics/category-summary", response_model=List[schemas.CategorySummary])
def get_category_summary(current_user = Depends(oauth2.get_current_user), db: Session = Depends(database.get_db)):
    results = db.query(
        models.Expense.category,
        func.sum(models.Expense.amount).label('total')
    ).filter(
        models.Expense.owner_id == current_user.id
    ).group_by(models.Expense.category).all()
    
    return [{"category": r.category, "total": r.total or 0.0} for r in results]

@app.get("/expense/analytics/monthly-trend", response_model=List[schemas.MonthlyTrend])
def get_monthly_trend(category: Optional[str] = None, exclude_category: Optional[str] = None, current_user = Depends(oauth2.get_current_user), db: Session = Depends(database.get_db)):
    query = db.query(
        extract('month', models.Expense.created_at).label('month'),
        extract('year', models.Expense.created_at).label('year'),
        func.sum(models.Expense.amount).label('total')
    ).filter(
        models.Expense.owner_id == current_user.id
    )
    
    if category:
        query = query.filter(models.Expense.category == category)
    if exclude_category:
        query = query.filter(models.Expense.category != exclude_category)
        
    results = query.group_by(
        extract('year', models.Expense.created_at),
        extract('month', models.Expense.created_at)
    ).order_by(
        extract('year', models.Expense.created_at),
        extract('month', models.Expense.created_at)
    ).all()

    return [{"month": int(r.month), "year": int(r.year), "total": r.total or 0.0} for r in results]

@app.get("/expense/{id}")
def getExpenseById( id: int, current_user = Depends(oauth2.get_current_user), db: Session = Depends(database.get_db)):
    expense = db.query(models.Expense).filter(models.Expense.id == id).first()
    if expense is None:
        raise HTTPException(
            status_code= status.HTTP_404_NOT_FOUND
        )
    if  expense.owner_id != current_user.id:
        raise HTTPException(
            status_code= status.HTTP_403_FORBIDDEN
        )
    else:
        return expense
    
@app.delete("/expense/{id}")
def deleteExpense(id:int, db:Session = Depends(database.get_db), current_user = Depends(oauth2.get_current_user)):
    expense = db.query(models.Expense).filter(models.Expense.id==id).first()

    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND)
    if(expense.owner_id != current_user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN)
   
    db.delete(expense)
    db.commit()

    return {"message": "Expense deleted successfully"}
    
@app.patch("/expense/{id}")
def updateExpense(update_fields: schemas.UpdateExpense,id:int, db:Session=Depends(database.get_db), current_user = Depends(oauth2.get_current_user)):
    expense = db.query(models.Expense).filter(models.Expense.id==id).first()
    if not expense:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND
        )
    if expense.owner_id != current_user.id:
        raise HTTPException(
            status_code =  status.HTTP_403_FORBIDDEN
        )
    update_data = update_fields.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(expense, key, value)

    db.commit()
    db.refresh(expense)

    return expense