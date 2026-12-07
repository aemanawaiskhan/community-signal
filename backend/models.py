from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)

    description = Column(Text, nullable=False)

    category = Column(String(100), default="Uncategorized")

    urgency = Column(String(50), default="Pending AI analysis")

    location = Column(String(255), nullable=True)

    image_path = Column(String(255), nullable=True)

    status = Column(String(50), default="Pending Verification")

    is_anonymous = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

class ReportAnalysis(Base):
    __tablename__ = "report_analyses"

    id = Column(Integer, primary_key=True, index=True)

    report_id = Column(
        Integer,
        ForeignKey("reports.id"),
        unique=True,
        nullable=False
    )

    category = Column(String(100))
    urgency = Column(String(50))
    summary = Column(Text)
    needs = Column(Text)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
