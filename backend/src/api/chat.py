from fastapi import APIRouter, HTTPException, status
from src.models.schemas import ChatRequest, ChatResponse, ErrorResponse
from src.services.chat_service import ChatService
from datetime import datetime

router = APIRouter(prefix="/api/chat", tags=["chat"])
chat_service = ChatService()


@router.post(
    "/message",
    response_model=ChatResponse,
    responses={
        400: {"model": ErrorResponse},
        500: {"model": ErrorResponse}
    }
)
async def send_message(request: ChatRequest):
    try:
        if not request.message and not request.image_data:
             raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Message or image cannot be empty"
            )
        
        if not chat_service.validate_conversation_history(request.conversation_history):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid conversation history format"
            )
        
        response_text = await chat_service.get_chat_response(
            user_message=request.message,
            conversation_history=request.conversation_history,
            image_data=request.image_data,
            csv_content=request.csv_content 
        )
        
        return ChatResponse(
            message=response_text,
            timestamp=datetime.now()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat: {str(e)}" 
        )

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "chat"}