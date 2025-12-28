from pydantic import BaseModel, Field
from typing import Optional, List


class ChatMessage(BaseModel):
    """Single chat message"""
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")


class ChatRequest(BaseModel):
    """Request schema for chat endpoint"""
    query: str = Field(..., description="Current user query")
    past_messages: Optional[List[ChatMessage]] = Field(
        default=None, 
        description="List of past conversation messages for context"
    )


class ChatResponse(BaseModel):
    """Response schema for chat endpoint"""
    response: str = Field(..., description="AI assistant response")
    message: ChatMessage = Field(..., description="The assistant message object")

