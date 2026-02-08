from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, DateTime, Date
from myapp.database import Base
from datetime import datetime
from sqlalchemy.sql import func


class Role(Base):
    
    __tablename__ = "role"

    roleid = Column(Integer, primary_key=True, index=True, autoincrement=True)
    role = Column(String, nullable=False, index=True)

class User(Base):

    __tablename__ = "user"

    userid = Column(Integer, primary_key=True, index=True, autoincrement=True)
    roleid = Column(Integer, ForeignKey("role.roleid"))
    name = Column(String, nullable=False, index=True)
    emailid = Column(String, nullable=False, index=True)
    password = Column(String, nullable=False, index=True)

class Meetings(Base):

    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String, nullable=False, index=True)
    description = Column(String, nullable=False, index=True)
    start_time = Column(String, nullable=False, index=True)
    duration = Column(Integer, nullable=False, index=True)
    host_id = Column(Integer, ForeignKey("user.userid"), nullable=False)

class Attendees(Base):

    __tablename__ = "attendees"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False)
    attendee_id = Column(Integer, ForeignKey("user.userid"), nullable=False)

class Meeting_Details(Base):

    __tablename__ = "meeting_details"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False)
    start_url = Column(String, nullable=False, index=True)
    join_url = Column(String, nullable=False, index=True)