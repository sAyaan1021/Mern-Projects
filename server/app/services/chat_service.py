from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any
import google.generativeai as genai
from app.models.student import Student
from app.models.student_skill import StudentSkill
from app.models.student_certification import StudentCertification
from app.core.config import settings
from app.schemas.chat import ChatMessage, ChatRequest
from loguru import logger


class ChatService:
    """Service layer for student chat operations using Gemini API"""
    
    @staticmethod
    def _get_student_context(db: Session, student: Student) -> str:
        """Build dynamic 'get to know me' paragraph for system prompt"""
        context_parts = []
        
        # Get institute type (School or College)
        institute_type = "institution"
        if student.institute:
            institute_type = student.institute.institute_type.lower()
        
        context_parts.append(f"The student is studying in a {institute_type}.")
        
        # Add current class if available
        if student.current_class:
            context_parts.append(f"They are currently in {student.current_class}.")
        
        # Get skills
        skills = db.query(StudentSkill).filter(StudentSkill.student_id == student.id).all()
        if skills:
            skill_list = []
            for skill in skills:
                proficiency_desc = "beginner" if skill.proficiency < 40 else "intermediate" if skill.proficiency < 70 else "advanced"
                skill_list.append(f"{skill.name} ({skill.sub_category}) - {proficiency_desc} level ({skill.proficiency}% proficiency)")
            
            skills_text = ", ".join(skill_list)
            context_parts.append(f"Their technical skills include: {skills_text}.")
        
        # Get certifications
        certifications = db.query(StudentCertification).filter(
            StudentCertification.student_id == student.id
        ).all()
        if certifications:
            cert_list = []
            for cert in certifications:
                status = "verified" if cert.verification_status else "unverified"
                cert_list.append(f"{cert.title} from {cert.issuing_organization} ({status})")
            
            certs_text = ", ".join(cert_list)
            context_parts.append(f"Their certifications include: {certs_text}.")
        
        return " ".join(context_parts) if context_parts else "No additional context available."
    
    @staticmethod
    def _build_system_prompt(student_context: str) -> str:
        """Build the system prompt tailored for student system"""
        base_prompt = """You are an AI assistant designed to help students with their academic and career-related questions. 
You are friendly, supportive, and provide clear, actionable advice. You understand the challenges students face and offer 
practical guidance on studies, skills development, career planning, and personal growth.

When answering questions:
- Be encouraging and positive
- Provide specific, actionable advice
- Consider the student's educational level and context
- Suggest relevant resources when appropriate
- Be concise but thorough
-Dont reply in more than 150-180 words and Keep it point to point

"""
        dynamic_context = f"\nAbout the student you're helping:\n{student_context}\n\nUse this information to personalize your responses and provide relevant advice."
        
        return base_prompt + dynamic_context
    
    @staticmethod
    def chat(
        db: Session,
        student: Student,
        chat_request: ChatRequest
    ) -> Dict[str, Any]:
        """Process chat request and return AI response"""
        try:
            # Initialize Gemini API
            if not hasattr(settings, 'GEMINI_API_KEY') or not settings.GEMINI_API_KEY:
                raise ValueError("GEMINI_API_KEY is not configured. Please set it in your .env file.")
            
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel('gemini-2.5-flash')
            
            # Get student context
            student_context = ChatService._get_student_context(db, student)
            
            # Build system prompt
            system_prompt = ChatService._build_system_prompt(student_context)
            
            # Build conversation history for Gemini
            conversation_history = []
            
            # If we have past messages, build history
            if chat_request.past_messages:
                for msg in chat_request.past_messages:
                    if msg.role == "user":
                        conversation_history.append({
                            "role": "user",
                            "parts": [msg.content]
                        })
                    elif msg.role == "assistant":
                        conversation_history.append({
                            "role": "model",
                            "parts": [msg.content]
                        })
            
            # Handle conversation with or without history
            if conversation_history:
                # We have past messages - use chat API with history
                # Prepend system prompt to the first user message in history
                if conversation_history and conversation_history[0]["role"] == "user":
                    # Add system context to the first user message
                    conversation_history[0]["parts"][0] = f"{system_prompt}\n\n{conversation_history[0]['parts'][0]}"
                
                # Create a chat session with history
                chat = model.start_chat(history=conversation_history)
                response = chat.send_message(chat_request.query)
            else:
                # No history - include system prompt with the current query
                full_prompt = f"{system_prompt}\n\nUser: {chat_request.query}\nAssistant:"
                response = model.generate_content(full_prompt)
            
            # Extract response text
            assistant_response = response.text if hasattr(response, 'text') else str(response)
            
            # Create response message
            assistant_message = ChatMessage(
                role="assistant",
                content=assistant_response
            )
            
            return {
                "response": assistant_response,
                "message": assistant_message
            }
            
        except ValueError as e:
            logger.error(f"Configuration error in chat service: {e}")
            raise
        except Exception as e:
            logger.error(f"Error in chat service: {e}")
            raise

