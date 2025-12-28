from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.opportunities import (
    StudentOpportunitiesResponse,
    CollegeOpportunitiesResponse
)
from app.services.opportunities_service import (
    get_student_opportunities,
    get_college_opportunities
)
from loguru import logger

router = APIRouter(prefix="/opportunities", tags=["opportunities"])


@router.get(
    "",
    status_code=status.HTTP_200_OK
)
def get_opportunities(
    type: str = Query(..., description="Type of opportunities: 'school' or 'college'"),
    current_user: User = Depends(get_current_user)
):
    """
    Get opportunities based on type (school or college)
    
    - **school**: Returns top colleges, certificates, and challenges
    - **college**: Returns jobs, internships, challenges, certificates, and courses
    
    Each category returns 5 randomly selected items from a pool of 50.
    """
    try:
        # Validate type parameter
        type_lower = type.lower().strip()
        
        if type_lower == "school":
            opportunities = get_student_opportunities()
            return StudentOpportunitiesResponse(
                top_colleges=opportunities["top_colleges"],
                certificates=opportunities["certificates"],
                challenges=opportunities["challenges"]
            )
        elif type_lower == "college":
            opportunities = get_college_opportunities()
            return CollegeOpportunitiesResponse(
                jobs=opportunities["jobs"],
                internships=opportunities["internships"],
                challenges=opportunities["challenges"],
                certificates=opportunities["certificates"],
                courses=opportunities["courses"]
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid type parameter. Must be 'school' or 'college'"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_opportunities endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

