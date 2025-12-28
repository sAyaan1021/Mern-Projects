from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.dependencies import require_admin, get_current_user, require_super_admin
from app.models.user import User
from app.models.admin import Admin
from app.services.admin_service import AdminService
from app.services.institute_service import InstituteService
from app.services.admin_chat_service import AdminChatService
from app.services.location_service import (
    get_all_states, get_states_list, get_districts_by_state,
    get_state_info, search_states, search_districts
)
from app.schemas.institute import InstituteResponse, InstituteSummary, InstituteUpdate
from app.schemas.admin_chat import (
    AdminChatMessageCreate, AdminChatMessageResponse, AdminListResponse
)
from loguru import logger

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/dashboard")
def get_state_dashboard(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get comprehensive state-level dashboard statistics"""
    try:
        # Get admin's state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        stats = AdminService.get_state_dashboard_stats(db, admin.state)
        return stats
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_state_dashboard: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/states/{state_name}/analytics")
def get_state_analytics(
    state_name: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive state-level analytics.
    Admin users can only access analytics for their own state.
    """
    try:
        # Get admin's state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Verify admin is accessing their own state
        if admin.state != state_name:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. You can only access analytics for your state: {admin.state}"
            )
        
        stats = AdminService.get_state_dashboard_stats(db, state_name)
        
        logger.info(f"Admin {current_user.id} accessed analytics for state {state_name}")
        return stats
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_state_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/districts/{district_name}")
def get_district_stats(
    district_name: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get comprehensive district-level statistics"""
    try:
        # Get admin's state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        stats = AdminService.get_district_stats(db, admin.state, district_name)
        return stats
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_district_stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/districts/{district_name}/analytics")
def get_district_analytics(
    district_name: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive district-level analytics.
    Admin users can only access analytics for districts within their state.
    Returns comprehensive district data including institutions, subjects, students, teachers, and all available metrics.
    """
    try:
        # Get admin's state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Verify district exists in admin's state
        district_in_state = db.query(Institute).filter(
            Institute.state == admin.state,
            Institute.district == district_name,
            Institute.is_active == True
        ).first()
        
        if not district_in_state:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"District '{district_name}' not found in your state: {admin.state}"
            )
        
        analytics = AdminService.get_district_stats(db, admin.state, district_name)
        
        logger.info(f"Admin {current_user.id} accessed analytics for district {district_name} in state {admin.state}")
        return analytics
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_district_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/institutes", response_model=List[InstituteResponse])
def get_state_institutes(
    district: Optional[str] = None,
    institute_type: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get all institutes in admin's state with comprehensive details"""
    try:
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        institutes, total = AdminService.get_state_institutes(
            db=db,
            state=admin.state,
            district=district,
            institute_type=institute_type,
            skip=skip,
            limit=limit
        )
        
        return institutes
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_state_institutes: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/institutes/{institute_id}", response_model=InstituteResponse)
def get_institute_details(
    institute_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get comprehensive institute details"""
    try:
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        institute = InstituteService.get_by_id(db, institute_id)
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Institute with id {institute_id} not found"
            )
        
        # Verify institute is in admin's state
        if institute.state != admin.state:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Institute is not in your state"
            )
        
        return institute
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_institute_details: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/institutes/{institute_id}/analytics")
def get_institute_analytics(
    institute_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get comprehensive analytics for an institute including all statistics, breakdowns, and detailed data"""
    try:
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        institute = InstituteService.get_by_id(db, institute_id)
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Institute with id {institute_id} not found"
            )
        
        # Verify institute is in admin's state
        if institute.state != admin.state:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Institute is not in your state"
            )
        
        analytics = InstituteService.get_comprehensive_institute_analytics(db, institute_id)
        
        logger.info(f"Admin {current_user.id} accessed analytics for institute {institute_id}")
        return analytics
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_institute_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/institutes/{institute_id}", response_model=InstituteResponse)
def update_institute(
    institute_id: int,
    institute_data: InstituteUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update institute details (admin can update institutes in their state)"""
    try:
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        institute = InstituteService.get_by_id(db, institute_id)
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Institute with id {institute_id} not found"
            )
        
        # Verify institute is in admin's state
        if institute.state != admin.state:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Institute is not in your state"
            )
        
        # Update institute
        update_data = institute_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(institute, field, value)
        
        db.commit()
        db.refresh(institute)
        
        logger.info(f"Admin {current_user.id} updated institute {institute_id}")
        return institute
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error in update_institute: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/institutes/{institute_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_institute(
    institute_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Soft delete institute (set is_active to False)"""
    try:
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        institute = InstituteService.get_by_id(db, institute_id)
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Institute with id {institute_id} not found"
            )
        
        # Verify institute is in admin's state
        if institute.state != admin.state:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Institute is not in your state"
            )
        
        # Soft delete
        institute.is_active = False
        db.commit()
        
        logger.info(f"Admin {current_user.id} deleted institute {institute_id}")
        return None
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error in delete_institute: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== LOCATION LISTING APIs (Public - No Auth Required) ====================

@router.get("/locations/states")
def get_all_states_list():
    """Get all states with their districts (Public endpoint - no auth required)"""
    try:
        states = get_all_states()
        return {
            "total_states": len(states),
            "states": states
        }
    except Exception as e:
        logger.error(f"Error in get_all_states_list: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/locations/states/simple")
def get_states_simple_list():
    """Get a simple list of all state names (Public endpoint - no auth required)"""
    try:
        states = get_states_list()
        return {
            "total_states": len(states),
            "states": states
        }
    except Exception as e:
        logger.error(f"Error in get_states_simple_list: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/locations/states/{state_name}")
def get_state_details(state_name: str):
    """Get detailed information about a specific state including all districts (Public endpoint - no auth required)"""
    try:
        state_info = get_state_info(state_name)
        if not state_info:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"State '{state_name}' not found"
            )
        return state_info
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_state_details: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/locations/states/{state_name}/districts")
def get_districts_for_state(state_name: str):
    """Get all districts for a specific state (Public endpoint - no auth required)"""
    try:
        districts = get_districts_by_state(state_name)
        if not districts:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"State '{state_name}' not found or has no districts"
            )
        return {
            "state": state_name,
            "total_districts": len(districts),
            "districts": districts
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_districts_for_state: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/locations/states/search")
def search_states_by_name(
    query: str = Query(..., description="Search query for state name")
):
    """Search states by name (case-insensitive) (Public endpoint - no auth required)"""
    try:
        if not query or len(query.strip()) < 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Search query must be at least 2 characters long"
            )
        
        matching_states = search_states(query.strip())
        return {
            "search_query": query,
            "total_results": len(matching_states),
            "states": matching_states
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in search_states_by_name: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/locations/states/{state_name}/districts/search")
def search_districts_in_state(
    state_name: str,
    query: str = Query(..., description="Search query for district name")
):
    """Search districts within a state (case-insensitive) (Public endpoint - no auth required)"""
    try:
        if not query or len(query.strip()) < 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Search query must be at least 2 characters long"
            )
        
        matching_districts = search_districts(state_name, query.strip())
        return {
            "state": state_name,
            "search_query": query,
            "total_results": len(matching_districts),
            "districts": matching_districts
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in search_districts_in_state: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== CHAT APIs ====================

@router.get("/chat/admins", response_model=AdminListResponse)
def get_all_admins_for_chat(
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """Get all admins with their state and last message, ordered by latest message (Super Admin only)"""
    try:
        # Get current admin record
        current_admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not current_admin:
            logger.error(f"Admin record not found for super admin user {current_user.id} (email: {current_user.email})")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Admin record not found for user {current_user.email}. A super admin user must have a corresponding Admin record with is_super_admin=True. Please create an Admin record linked to this user."
            )
        
        # Verify that the admin record is actually a super admin
        if not current_admin.is_super_admin:
            logger.warning(f"User {current_user.id} has SUPER_ADMIN role but Admin record {current_admin.id} has is_super_admin=False")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your admin record is not configured as a super admin. Please update the Admin record to set is_super_admin=True."
            )
        
        # Get all admins with last message
        admins = AdminChatService.get_all_admins_with_last_message(db, current_admin.id)
        
        return AdminListResponse(
            admins=admins,
            total=len(admins)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_all_admins_for_chat: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )




@router.get("/chat/messages/{admin_id}", response_model=List[AdminChatMessageResponse])
def get_conversation_messages(
    admin_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get all messages in a conversation with a specific admin"""
    try:
        # Get current admin record
        current_admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not current_admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Verify target admin exists
        target_admin = db.query(Admin).filter(Admin.id == admin_id).first()
        if not target_admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Admin with id {admin_id} not found"
            )
        
        # If current user is not super admin, they can only view conversation with super admin
        if not current_admin.is_super_admin:
            if not target_admin.is_super_admin:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only view conversations with super admin"
                )
        
        # Get conversation messages
        messages = AdminChatService.get_conversation(db, current_admin.id, admin_id, skip, limit)
        
        # Mark messages as read (messages sent to current admin)
        AdminChatService.mark_messages_as_read(db, current_admin.id, admin_id)
        
        return messages
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_conversation_messages: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/chat/conversation", response_model=List[AdminChatMessageResponse])
def get_my_conversation(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get conversation with super admin (for regular admins) or get conversation with a specific admin (for super admin)"""
    try:
        # Get current admin record
        current_admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not current_admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # If super admin, they need to use the other endpoint with admin_id
        if current_admin.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Super admin must use /chat/messages/{admin_id} endpoint"
            )
        
        # For regular admin, get conversation with super admin
        super_admin_id = AdminChatService.get_super_admin_id(db)
        if not super_admin_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Super admin not found"
            )
        
        # Get conversation messages
        messages = AdminChatService.get_conversation(db, current_admin.id, super_admin_id, skip, limit)
        
        # Mark messages as read
        AdminChatService.mark_messages_as_read(db, current_admin.id, super_admin_id)
        
        return messages
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_conversation: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/chat/messages/send", response_model=AdminChatMessageResponse, status_code=status.HTTP_201_CREATED)
def send_message(
    message_data: AdminChatMessageCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Send a message (Super Admin can send to any admin, regular admins can only send to super admin)"""
    try:
        # Get current admin record
        current_admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not current_admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Verify receiver exists
        receiver = db.query(Admin).filter(Admin.id == message_data.receiver_admin_id).first()
        if not receiver:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Receiver admin with id {message_data.receiver_admin_id} not found"
            )
        
        # If current user is not super admin, they can only send to super admin
        if not current_admin.is_super_admin:
            if not receiver.is_super_admin:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only send messages to super admin"
                )
        
        # Send message
        message = AdminChatService.send_message(db, current_admin.id, message_data)
        
        return message
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in send_message: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

