from pydantic import BaseModel
from typing import List, Optional, Literal, Union
from datetime import datetime


class Content(BaseModel):
    text: str
    image_base64: Optional[str] = None


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: Union[str, Content]
    timestamp: datetime = datetime.now()


class ChatRequest(BaseModel):
    message: str
    image_data: Optional[str] = None 
    csv_content: Optional[str] = None
    conversation_history: List[Message] = []


class ChatResponse(BaseModel):
    message: str
    timestamp: datetime
    conversation_id: Optional[str] = None


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None