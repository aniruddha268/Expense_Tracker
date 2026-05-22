from .database import Base
from sqlalchemy import Column, Integer, String, Float, ForeignKey, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
class DBUser(Base):
    __tablename__ = "users"
    id= Column(Integer, primary_key=True, index=True)
    email = Column(String, unique= True)
    password = Column(String)
    expenses = relationship("Expense", back_populates="owner")
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
class Expense(Base):
    __tablename__="expenses"
    id = Column(Integer, primary_key = True, index=True)
    amount= Column(Float, nullable=False)
    category= Column(String, nullable=False)
    description = Column(String, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete= "CASCADE"), nullable=False)
    owner = relationship("DBUser", back_populates="expenses")
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())