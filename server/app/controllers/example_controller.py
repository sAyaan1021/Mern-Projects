from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.schemas.example import ExampleCreate, ExampleUpdate, ExampleResponse
from app.services.example_service import ExampleService
from loguru import logger

router = APIRouter(prefix="/examples", tags=["examples"])


@router.post("/", response_model=ExampleResponse, status_code=status.HTTP_201_CREATED)
def create_example(
    example_data: ExampleCreate,
    db: Session = Depends(get_db)
):
    """Create a new example"""
    try:
        return ExampleService.create(db, example_data)
    except Exception as e:
        logger.error(f"Error in create_example endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create example"
        )


@router.get("/", response_model=List[ExampleResponse])
def get_examples(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all examples with pagination"""
    try:
        return ExampleService.get_all(db, skip=skip, limit=limit)
    except Exception as e:
        logger.error(f"Error in get_examples endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch examples"
        )


@router.get("/{example_id}", response_model=ExampleResponse)
def get_example(
    example_id: int,
    db: Session = Depends(get_db)
):
    """Get example by ID"""
    example = ExampleService.get_by_id(db, example_id)
    if not example:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Example with id {example_id} not found"
        )
    return example


@router.put("/{example_id}", response_model=ExampleResponse)
def update_example(
    example_id: int,
    example_data: ExampleUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing example"""
    example = ExampleService.update(db, example_id, example_data)
    if not example:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Example with id {example_id} not found"
        )
    return example


@router.delete("/{example_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_example(
    example_id: int,
    db: Session = Depends(get_db)
):
    """Delete an example"""
    success = ExampleService.delete(db, example_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Example with id {example_id} not found"
        )
    return None




